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
    const response = await articulosApi.obtener(id);
    const article = dataOf(response);
    let eligible = article.elegibleRag;
    if (eligible === undefined || eligible === null) {
      eligible = article.activo && article.verificado;
    }

    const page = h("div", { class: "page" }, [
      h("div", { class: "back-line" }, link("← Volver a conocimiento", "/conocimiento")),
      pageHeader(text(article.titulo), "Artículo de la base de conocimiento.", [
        badge(article.activo ? "Activo" : "Inactivo", article.activo ? "success" : "neutral"),
        badge(article.verificado ? "Verificado" : "Sin verificar", article.verificado ? "success" : "warning"),
        badge(eligible ? "Elegible RAG" : "No elegible", eligible ? "success" : "warning"),
        ...createAdminActions(id),
      ]),
      !eligible ? notice("Este artículo no se usa en respuestas del asistente.", "warning") : null,
      createArticleContent(article),
      createMetadataCard(article),
      isAdmin() ? createAdminPanel(article, id, eligible) : null,
    ]);

    main.replaceChildren(page);
    if (isAdmin()) bindStatusSwitches(main, id, eligible);
  } catch (error) {
    let content;
    if (error.code === "ARTICULO_NO_ENCONTRADO") {
      content = emptyState(
        "No encontramos este artículo",
        "Vuelve a la base de conocimiento.",
        link("Volver", "/conocimiento", "button button--primary"),
      );
    } else {
      const retry = function () {
        renderArticleDetail(main, id);
      };
      content = errorState(error, retry);
    }

    main.replaceChildren(h("div", { class: "page" }, content));
  }
}

function createAdminActions(id) {
  if (!isAdmin()) return [];

  return [
    link("Editar", `/conocimiento/${escapePath(id)}/editar`, "button button--secondary"),
    button("Reindexar", "reindex-article", "primary", { "data-id": id }),
  ];
}

function createArticleContent(article) {
  const sections = [];
  const fields = [
    ["Problema", article.problema],
    ["Síntomas", article.sintomas],
    ["Causa", article.causa],
    ["Solución", article.solucion],
  ];

  for (const [title, value] of fields) {
    sections.push(card(title, h("p", {
      class: "description-text",
      text: text(value),
    })));
  }

  return h("div", { class: "article-content" }, sections);
}

function createMetadataCard(article) {
  const hash = h("div", {}, [
    h("dt", { text: "Hash de contenido" }),
    h("dd", {}, [
      h("span", { class: "hash-value", text: text(article.contenidoHash) }),
      article.contenidoHash
        ? button("Copiar", "copy-hash", "ghost", { "data-hash": article.contenidoHash })
        : null,
    ]),
  ]);

  const details = [
    meta("Autor", article.autor?.nombre ?? article.autorId),
    meta("Creado", fmtDate(article.fechaCreacion)),
    meta("Actualizado", fmtDate(article.fechaActualizacion)),
    hash,
  ];

  if (article.indexadoEn) details.push(meta("Indexado en", fmtDate(article.indexadoEn)));
  return card("Detalles", h("dl", { class: "metadata-grid" }, details));
}

function createAdminPanel(article, id, eligible) {
  const message = eligible
    ? "Este artículo puede aparecer como fuente RAG."
    : "Este artículo no se usará como fuente RAG.";
  const savedMessage = state.reindexMessages[id]
    ? notice(state.reindexMessages[id], "success")
    : null;

  return card("Estado y reindexación", h("div", {}, [
    h("div", { class: "switch-row" }, [
      switchField("Activo", "activo", article.activo),
      switchField("Verificado", "verificado", article.verificado),
    ]),
    h("p", { class: "eligibility-hint", text: message }),
    h("div", { "data-action-result": "" }, savedMessage),
  ]));
}

function bindStatusSwitches(main, id, eligible) {
  const inputs = main.querySelectorAll('[name="activo"], [name="verificado"]');

  for (const input of inputs) {
    input.addEventListener("change", async function () {
      if (input.name === "activo" && !input.checked && eligible) {
        const shouldContinue = window.confirm(
          "Al desactivar este artículo dejará de usarse como fuente del asistente. ¿Continuar?",
        );

        if (!shouldContinue) {
          input.checked = true;
          return;
        }
      }

      const currentInput = main.querySelector(`[name=${input.name}]`);
      const value = currentInput.checked;

      try {
        await articulosApi.cambiarEstado(id, { [input.name]: value });
        showToast("Estado del artículo actualizado.");
        renderArticleDetail(main, id);
      } catch (error) {
        input.checked = !input.checked;
        showToast(errorMessage(error), "error");
      }
    });
  }
}
