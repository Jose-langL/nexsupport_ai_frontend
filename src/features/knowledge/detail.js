
import { h, dataOf, escapePath, fmtDate, text } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { isAdmin } from "../../core/session.js";
import { articulosApi } from "../../api/articulos.js";
import { errorMessage } from "../../api/errors.js";
import { badge, button, card, emptyState, errorState, link, loadingState, meta, notice, pageHeader } from "../../ui/base.js";
import { switchField } from "../../ui/forms.js";
import { showToast } from "../../ui/toast.js";

export async function renderArticleDetail(main, id) {
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando artículo")));
  try {
    const item = dataOf(await articulosApi.obtener(id));
    const eligible = item.elegibleRag ?? (item.activo && item.verificado);

    main.replaceChildren(h("div", { class: "page" }, [
      h("div", { class: "back-line" }, link("← Volver a conocimiento", "/conocimiento")),
      pageHeader(text(item.titulo), "Artículo de la base de conocimiento.", [
        badge(item.activo ? "Activo" : "Inactivo", item.activo ? "success" : "neutral"),
        badge(item.verificado ? "Verificado" : "Sin verificar", item.verificado ? "success" : "warning"),
        badge(eligible ? "Elegible RAG" : "No elegible", eligible ? "success" : "warning"),
        ...adminActions(id),
      ]),
      !eligible ? notice("Este artículo no se usa en respuestas del asistente.", "warning") : null,
      articleContent(item),
      metadataCard(item),
      isAdmin() ? adminPanel(item, id, eligible) : null,
    ]));

    if (isAdmin()) bindStatusSwitches(main, id, eligible);
  } catch (error) {
    main.replaceChildren(h("div", { class: "page" }, [
      error.code === "ARTICULO_NO_ENCONTRADO"
        ? emptyState("No encontramos este artículo", "Vuelve a la base de conocimiento.", link("Volver", "/conocimiento", "button button--primary"))
        : errorState(error, () => renderArticleDetail(main, id)),
    ]));
  }
}

function adminActions(id) {
  if (!isAdmin()) return [];
  return [
    link("Editar", `/conocimiento/${escapePath(id)}/editar`, "button button--secondary"),
    button("Reindexar", "reindex-article", "primary", { "data-id": id }),
  ];
}

function articleContent(item) {
  return h("div", { class: "article-content" }, [
    card("Problema", h("p", { class: "description-text", text: text(item.problema) })),
    card("Síntomas", h("p", { class: "description-text", text: text(item.sintomas) })),
    card("Causa", h("p", { class: "description-text", text: text(item.causa) })),
    card("Solución", h("p", { class: "description-text", text: text(item.solucion) })),
  ]);
}

function metadataCard(item) {
  const hash = h("div", {}, [
    h("dt", { text: "Hash de contenido" }),
    h("dd", {}, [
      h("span", { class: "hash-value", text: text(item.contenidoHash) }),
      item.contenidoHash ? button("Copiar", "copy-hash", "ghost", { "data-hash": item.contenidoHash }) : null,
    ]),
  ]);
  const metadata = [
    meta("Autor", item.autor?.nombre ?? item.autorId),
    meta("Creado", fmtDate(item.fechaCreacion)),
    meta("Actualizado", fmtDate(item.fechaActualizacion)),
    hash,
  ];
  if (item.indexadoEn) metadata.push(meta("Indexado en", fmtDate(item.indexadoEn)));
  return card("Detalles", h("dl", { class: "metadata-grid" }, metadata));
}

function adminPanel(item, id, eligible) {
  return card("Estado y reindexación", h("div", {}, [
    h("div", { class: "switch-row" }, [switchField("Activo", "activo", item.activo), switchField("Verificado", "verificado", item.verificado)]),
    h("p", { class: "eligibility-hint", text: eligible ? "Este artículo puede aparecer como fuente RAG." : "Este artículo no se usará como fuente RAG." }),
    h("div", { "data-action-result": "" }, state.reindexMessages[id] ? notice(state.reindexMessages[id], "success") : null),
  ]));
}


function bindStatusSwitches(main, id, eligible) {
  main.querySelectorAll("[name=activo], [name=verificado]").forEach((input) => input.addEventListener("change", async () => {
    if (input.name === "activo" && !input.checked && eligible && !window.confirm("Al desactivar este artículo dejará de usarse como fuente del asistente. ¿Continuar?")) {
      input.checked = true;
      return;
    }
    const value = main.querySelector(`[name=${input.name}]`).checked;
    try {
      await articulosApi.cambiarEstado(id, { [input.name]: value });
      showToast("Estado del artículo actualizado.");
      renderArticleDetail(main, id);
    } catch (error) {
      input.checked = !input.checked;
      showToast(errorMessage(error), "error");
    }
  }));
}
