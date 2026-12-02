import { h } from "../../core/dom.js";
import { button, emptyState, link, notice, pageHeader } from "../../ui/base.js";
import { dataTable } from "../../ui/data.js";
import { field } from "../../ui/forms.js";

const TITLES = {
  categorias: "Categorías",
  usuarios: "Usuarios",
  areas: "Áreas",
};

const SHAPES = {
  categorias: {
    headers: ["Nombre", "Descripción", "Incidentes"],
    fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]],
  },
  usuarios: {
    headers: ["Nombre", "Correo", "Rol", "Área", "Activo"],
    fields: [["Nombre", "nombre"], ["Correo", "correo"], ["Rol", "rol"], ["Área", "area"], ["Activo", "activo"]],
  },
  areas: {
    headers: ["Nombre", "Descripción", "Activo", "Usuarios"],
    fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]],
  },
};

const HINT = "Disponible cuando exista el endpoint de catálogo.";

export function renderAdmin(main, section) {
  const config = SHAPES[section];
  const tabs = [];

  for (const [key, title] of Object.entries(TITLES)) {
    let className = "tab";
    if (key === section) className += " is-active";
    tabs.push(link(title, `/administracion/${key}`, className));
  }

  const formFields = [];
  for (const [label, name] of config.fields) {
    formFields.push(createFormControl(label, name));
  }

  const disabledForm = h("form", {
    class: "form-panel admin-placeholder",
    "aria-describedby": "admin-backend-block",
  }, [
    h("h2", {
      class: "panel-title",
      text: `Nuevo registro de ${TITLES[section].toLowerCase()}`,
    }),
    h("div", { class: "form-grid" }, formFields),
    button("Guardar", "", "primary", { disabled: true }),
  ]);

  const formControls = disabledForm.querySelectorAll("input, textarea, select");
  for (const input of formControls) input.disabled = true;

  const page = h("div", { class: "page" }, [
    pageHeader(`Administración · ${TITLES[section]}`, "Gobierno de los catálogos de Next Support."),
    h("nav", { class: "tabs", "aria-label": "Administración" }, tabs),
    notice(`Función pendiente de backend: no existe GET/POST para ${section}. No se guardan cambios desde esta pantalla.`, "warning"),
    h("div", { id: "admin-backend-block", class: "admin-layout" }, [
      h("section", {}, [
        h("h2", { class: "section-heading", text: TITLES[section] }),
        dataTable(TITLES[section], config.headers, []),
        emptyState("No hay datos disponibles", "Cuando el backend publique este catálogo, aparecerán aquí los registros."),
      ]),
      disabledForm,
    ]),
  ]);

  main.replaceChildren(page);
}

function createFormControl(label, name) {
  if (name === "rol") {
    return field(label, `admin-${name}`, {
      select: [
        { value: "ADMINISTRADOR", label: "Administrador" },
        { value: "USUARIO", label: "Usuario" },
      ],
      hint: HINT,
    });
  }

  if (name === "area") {
    return field(label, `admin-${name}`, {
      select: [{ value: "", label: "Área" }],
      hint: HINT,
    });
  }

  if (name === "activo") {
    return h("label", { class: "checkbox-field" }, [
      h("input", { type: "checkbox" }),
      h("span", { text: "Activo" }),
    ]);
  }

  return field(label, `admin-${name}`, { hint: HINT });
}
