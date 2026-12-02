import { h, dataOf, escapePath } from "../../core/dom.js";
import { articulosApi } from "../../api/articulos.js";
import { emptyState, errorState, link, loadingState, notice, pageHeader } from "../../ui/base.js";
import { field, switchField } from "../../ui/forms.js";

export function renderArticleForm(main, id = null) {
  const isEdit = Boolean(id);

  function showForm(article = {}) {
    const form = h("form", {
      class: "form-panel",
      "data-action": isEdit ? "update-article" : "create-article",
      "data-id": id ?? "",
      novalidate: true,
    }, [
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

    const activeSwitch = form.querySelector('[name="activo"]');
    const verifiedSwitch = form.querySelector('[name="verificado"]');
    const eligibilityHint = form.querySelector("[data-eligibility]");

    function updateEligibilityHint() {
      const isEligible = activeSwitch.checked && verifiedSwitch.checked;
      let message = "No se usará como fuente hasta estar activo y verificado.";
      let type = "warning";

      if (isEligible) {
        message = "Este artículo se usará como fuente del asistente.";
        type = "success";
      }

      eligibilityHint.replaceChildren(notice(message, type));
    }

    activeSwitch.addEventListener("change", updateEligibilityHint);
    verifiedSwitch.addEventListener("change", updateEligibilityHint);
    updateEligibilityHint();

    const title = isEdit ? "Editar artículo" : "Nuevo artículo";
    const page = h("div", { class: "page page--narrow" }, [
      pageHeader(title, "Documenta el problema y una solución reproducible."),
      form,
    ]);

    main.replaceChildren(page);
  }

  if (!isEdit) {
    showForm();
    return;
  }

  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando artículo")));
  articulosApi.obtener(id)
    .then(function (response) {
      showForm(dataOf(response));
    })
    .catch(function (error) {
      let message;
      if (error.code === "ARTICULO_NO_ENCONTRADO") {
        message = emptyState(
          "No encontramos este artículo",
          "Vuelve a la base de conocimiento.",
          link("Volver", "/conocimiento", "button button--primary"),
        );
      } else {
        const retry = function () {
          renderArticleForm(main, id);
        };
        message = errorState(error, retry);
      }

      main.replaceChildren(h("div", { class: "page" }, message));
    });
}
