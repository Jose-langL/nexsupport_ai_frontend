import { h } from "../../core/dom.js";
import {
  CATEGORIAS_TEMPORALES,
  PRIORIDADES,
  PRIORIDAD_LABELS,
  USUARIOS_TEMPORALES,
} from "../../core/catalogs.js";
import { link, notice, pageHeader } from "../../ui/base.js";
import { field } from "../../ui/forms.js";

export function renderIncidentForm(main) {
  const priorityOptions = [];
  for (const priority of PRIORIDADES) {
    priorityOptions.push({
      value: priority,
      label: PRIORIDAD_LABELS[priority],
    });
  }

  const form = h("form", {
    class: "form-panel",
    "data-action": "create-incident",
    novalidate: true,
  }, [
    field("Título", "titulo", { required: true, minlength: 5, maxlength: 200 }),
    field("Descripción", "descripcion", {
      textarea: true,
      required: true,
      minlength: 10,
      maxlength: 5000,
      rows: 6,
    }),
    h("div", { class: "form-grid" }, [
      field("Categoría", "categoriaId", { select: CATEGORIAS_TEMPORALES, required: true }),
      field("Prioridad", "prioridad", { select: priorityOptions, required: true }),
    ]),
    field("Usuario responsable", "usuarioId", {
      select: USUARIOS_TEMPORALES,
      required: true,
      hint: "Catálogo temporal: confirma IDs con el backend.",
    }),
    notice("El incidente se creará con estado Abierto. Los catálogos son temporales hasta que exista su API.", "warning"),
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [
      link("Cancelar", "/incidentes", "button button--secondary"),
      h("button", { class: "button button--primary", type: "submit" }, "Crear incidente"),
    ]),
  ]);

  const description = form.querySelector('[name="descripcion"]');
  const counter = h("small", {
    class: "field-hint counter",
    "aria-live": "polite",
    text: "0 / 5000",
  });

  description.parentElement.append(counter);
  description.addEventListener("input", function () {
    counter.textContent = `${description.value.length} / 5000`;
  });

  const page = h("div", { class: "page page--narrow" }, [
    pageHeader("Nuevo incidente", "Describe el problema para que el equipo pueda investigarlo."),
    form,
  ]);

  main.replaceChildren(page);
}
