
import { h, dataOf, escapePath } from "../../core/dom.js";
import { articulosApi } from "../../api/articulos.js";
import { emptyState, errorState, link, loadingState, notice, pageHeader } from "../../ui/base.js";
import { field, switchField } from "../../ui/forms.js";


export function renderArticleForm(main, id = null) {
  const isEdit = Boolean(id);

  const show = (article = {}) => {
    const form = h("form", { class: "form-panel", "data-action": isEdit ? "update-article" : "create-article", "data-id": id ?? "", novalidate: true }, [
      field("Título", "titulo", { required: true, maxlength: 200, value: article.titulo }),
      field("Problema", "problema", { textarea: true, required: true, maxlength: 5000, value: article.problema }),
      field("Síntomas", "sintomas", { textarea: true, required: true, maxlength: 5000, value: article.sintomas }),
      field("Causa", "causa", { textarea: true, required: true, maxlength: 5000, value: article.causa }),
      field("Solución", "solucion", { textarea: true, required: true, maxlength: 5000, value: article.solucion }),
      h("div", { class: "switch-row" }, [
        switchField("Activo", "activo", article.activo ?? true),
        switchField("Verificado", "verificado", article.verificado ?? false),
      ]),
      h("div", { class: "eligibility-hint", "data-eligibility": "" }),
      h("p", { class: "form-error", role: "alert" }),
      h("div", { class: "form-actions" }, [
        link("Cancelar", isEdit ? `/conocimiento/${escapePath(id)}` : "/conocimiento", "button button--secondary"),
        h("button", { class: "button button--primary", type: "submit" }, isEdit ? "Guardar cambios" : "Guardar artículo"),
      ]),
    ]);

    const updateHint = () => {
      const eligible = form.querySelector("[name=activo]").checked && form.querySelector("[name=verificado]").checked;
      form.querySelector("[data-eligibility]").replaceChildren(notice(
        eligible ? "Este artículo se usará como fuente del asistente." : "No se usará como fuente hasta estar activo y verificado.",
        eligible ? "success" : "warning",
      ));
    };
    form.querySelectorAll("[name=activo], [name=verificado]").forEach((input) => input.addEventListener("change", updateHint));
    updateHint();

    main.replaceChildren(h("div", { class: "page page--narrow" }, [
      pageHeader(isEdit ? "Editar artículo" : "Nuevo artículo", "Documenta el problema y una solución reproducible."),
      form,
    ]));
  };

  if (!isEdit) {
    show();
    return;
  }

  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando artículo")));
  articulosApi.obtener(id)
    .then((body) => show(dataOf(body)))
    .catch((error) => main.replaceChildren(h("div", { class: "page" }, [
      error.code === "ARTICULO_NO_ENCONTRADO"
        ? emptyState("No encontramos este artículo", "Vuelve a la base de conocimiento.", link("Volver", "/conocimiento", "button button--primary"))
        : errorState(error, () => renderArticleForm(main, id)),
    ])));
}
