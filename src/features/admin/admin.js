import { h, listOf, text } from "../../core/dom.js";
import { catalogosApi } from "../../api/catalogos.js";
import { badge, emptyState, errorState, link, loadingState, pageHeader } from "../../ui/base.js";
import { dataTable, pagination } from "../../ui/data.js";
import { field, fillSelect, switchField } from "../../ui/forms.js";
import { setConnection, setConnectionFrom } from "../../ui/connection.js";

const TITLES = {
  categorias: "Categorías",
  usuarios: "Usuarios",
  areas: "Áreas",
};

const ROLE_OPTIONS = [
  { value: "USUARIO", label: "Usuario" },
  { value: "ADMINISTRADOR", label: "Administrador" },
];

function activeBadge(activo) {
  return badge(activo ? "Activo" : "Inactivo", activo ? "success" : "neutral");
}

const SECTIONS = {
  categorias: {
    load: (page) => catalogosApi.categorias({ page, limit: 20 }),
    headers: ["Nombre", "Descripción"],
    row: (item) => [h("td", { text: text(item.nombre) }), h("td", { text: text(item.descripcion) })],
    fields: () => [
      field("Nombre", "nombre", { required: true, maxlength: 80 }),
      field("Descripción", "descripcion", { textarea: true, maxlength: 2000, rows: 3 }),
    ],
  },
  areas: {
    load: (page) => catalogosApi.areas({ page, limit: 20 }),
    headers: ["Nombre", "Descripción", "Estado"],
    row: (item) => [
      h("td", { text: text(item.nombre) }),
      h("td", { text: text(item.descripcion) }),
      h("td", {}, activeBadge(item.activo)),
    ],
    fields: () => [
      field("Nombre", "nombre", { required: true, maxlength: 80 }),
      field("Descripción", "descripcion", { textarea: true, maxlength: 2000, rows: 3 }),
      switchField("Activa", "activo", true),
    ],
  },
  usuarios: {
    load: (page) => catalogosApi.usuarios({ page, limit: 20 }),
    headers: ["Nombre", "Correo", "Rol", "Área", "Estado"],
    row: (item) => [
      h("td", { text: text(item.nombre) }),
      h("td", { text: text(item.correo) }),
      h("td", {}, badge(item.rol === "ADMINISTRADOR" ? "Administrador" : "Usuario", item.rol === "ADMINISTRADOR" ? "info" : "neutral")),
      h("td", { text: text(item.area?.nombre) }),
      h("td", {}, activeBadge(item.activo)),
    ],
    fields: () => {
      const areaField = field("Área", "areaId", { select: [], required: true });
      fillSelect(areaField.querySelector("select"), async () => {
        const items = listOf(await catalogosApi.areas({ activo: true }));
        return items.map((area) => ({ value: String(area.id), label: area.nombre }));
      });
      return [
        field("Nombre", "nombre", { required: true, maxlength: 120 }),
        field("Correo", "correo", { type: "email", required: true, maxlength: 160 }),
        field("Contraseña inicial", "password", { type: "password", required: true, minlength: 8, maxlength: 128 }),
        field("Rol", "rol", { select: ROLE_OPTIONS, value: "USUARIO", required: true }),
        areaField,
        switchField("Activo", "activo", true),
      ];
    },
  },
};

export async function renderAdmin(main, section) {
  const config = SECTIONS[section];
  const currentPage = Number(new URLSearchParams(location.search).get("page")) || 1;

  const tabs = Object.entries(TITLES).map(([key, title]) =>
    link(title, `/administracion/${key}`, key === section ? "tab is-active" : "tab"));

  const listHost = h("section", {}, [
    h("h2", { class: "section-heading", text: TITLES[section] }),
    loadingState(`Cargando ${TITLES[section].toLowerCase()}`),
  ]);

  const form = h("form", {
    class: "form-panel",
    "data-action": "admin-create",
    "data-section": section,
    novalidate: true,
  }, [
    h("h2", { class: "panel-title", text: `Nuevo registro de ${TITLES[section].toLowerCase()}` }),
    h("div", { class: "form-grid" }, config.fields()),
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [
      h("button", { class: "button button--primary", type: "submit" }, "Guardar"),
    ]),
  ]);

  main.replaceChildren(h("div", { class: "page" }, [
    pageHeader(`Administración · ${TITLES[section]}`, "Gobierno de los catálogos de Next Support."),
    h("nav", { class: "tabs", "aria-label": "Administración" }, tabs),
    h("div", { class: "admin-layout" }, [listHost, form]),
  ]));

  await loadList(listHost, config, section, currentPage);
}

async function loadList(host, config, section, page) {
  const heading = h("h2", { class: "section-heading", text: TITLES[section] });

  try {
    const body = await config.load(page);
    const items = listOf(body);
    setConnection(true);

    if (!items.length) {
      host.replaceChildren(heading, emptyState("Aún no hay registros", "Usa el formulario para crear el primero."));
      return;
    }

    const rows = items.map((item) => h("tr", {}, config.row(item)));
    host.replaceChildren(
      heading,
      dataTable(TITLES[section], config.headers, rows),
      pagination(body?.paginacion, `/administracion/${section}`),
    );
  } catch (error) {
    host.replaceChildren(heading, errorState(error, () => loadList(host, config, section, page)));
    setConnectionFrom(error);
  }
}
