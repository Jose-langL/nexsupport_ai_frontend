
import { h } from "../../core/dom.js";
import { button, emptyState, link, notice, pageHeader } from "../../ui/base.js";
import { dataTable } from "../../ui/data.js";
import { field } from "../../ui/forms.js";

const TITLES = { categorias: "Categorías", usuarios: "Usuarios", areas: "Áreas" };
const SHAPES = {
  categorias: { headers: ["Nombre", "Descripción", "Incidentes"], fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]] },
  usuarios: { headers: ["Nombre", "Correo", "Rol", "Área", "Activo"], fields: [["Nombre", "nombre"], ["Correo", "correo"], ["Rol", "rol"], ["Área", "area"], ["Activo", "activo"]] },
  areas: { headers: ["Nombre", "Descripción", "Activo", "Usuarios"], fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]] },
};
const HINT = "Disponible cuando exista el endpoint de catálogo.";

export function renderAdmin(main, section) {
  const config = SHAPES[section];
  const tabs = h("nav", { class: "tabs", "aria-label": "Administración" }, Object.entries(TITLES).map(([key, title]) =>
    link(title, `/administracion/${key}`, key === section ? "tab is-active" : "tab")));

  const disabledForm = h("form", { class: "form-panel admin-placeholder", "aria-describedby": "admin-backend-block" }, [
    h("h2", { class: "panel-title", text: `Nuevo registro de ${TITLES[section].toLowerCase()}` }),
    h("div", { class: "form-grid" }, config.fields.map(([label, name]) => formControl(label, name))),
    button("Guardar", "", "primary", { disabled: true }),
  ]);
  disabledForm.querySelectorAll("input, textarea, select").forEach((input) => { input.disabled = true; });

  main.replaceChildren(h("div", { class: "page" }, [
    pageHeader(`Administración · ${TITLES[section]}`, "Gobierno de los catálogos de Next Support."),
    tabs,
    notice(`Función pendiente de backend: no existe GET/POST para ${section}. No se guardan cambios desde esta pantalla.`, "warning", null),
    h("div", { id: "admin-backend-block", class: "admin-layout" }, [
      h("section", {}, [
        h("h2", { class: "section-heading", text: TITLES[section] }),
        dataTable(TITLES[section], config.headers, []),
        emptyState("No hay datos disponibles", "Cuando el backend publique este catálogo, aparecerán aquí los registros."),
      ]),
      disabledForm,
    ]),
  ]));
}


function formControl(label, name) {
  if (name === "rol") {
    return field(label, `admin-${name}`, {
      select: [{ value: "ADMINISTRADOR", label: "Administrador" }, { value: "USUARIO", label: "Usuario" }],
      hint: HINT,
    });
  }
  if (name === "area") return field(label, `admin-${name}`, { select: [{ value: "", label: "Área" }], hint: HINT });
  if (name === "activo") return h("label", { class: "checkbox-field" }, [h("input", { type: "checkbox" }), h("span", { text: "Activo" })]);
  return field(label, `admin-${name}`, { hint: HINT });
}
