import { h, text, fmtNumber } from "../core/dom.js";
import {
  ESTADOS,
  ESTADO_LABELS,
  PRIORIDADES,
  PRIORIDAD_LABELS,
} from "../core/catalogs.js";
import { button, link } from "./base.js";
import { field, fillSelect } from "./forms.js";
import { opcionesCategorias } from "../api/catalogos.js";

export function dataTable(caption, headers, rows) {
  const table = h("table", { class: "data-table" });
  const headerCells = [];
  const tableRows = [];

  table.append(h("caption", { class: "sr-only", text: caption }));

  for (const header of headers) {
    headerCells.push(h("th", { scope: "col", text: header }));
  }
  table.append(h("thead", {}, h("tr", {}, headerCells)));

  for (const row of rows) {
    for (let index = 0; index < row.children.length; index += 1) {
      let label = headers[index];
      if (label === undefined || label === null) label = "Dato";
      row.children[index].setAttribute("data-label", label);
    }
    tableRows.push(row);
  }

  table.append(h("tbody", {}, tableRows));
  return h("div", { class: "table-wrap" }, table);
}

export function pagination(paging, currentHref) {
  if (!paging || paging.totalPaginas <= 1) {
    let total = 0;
    if (paging && paging.total !== undefined && paging.total !== null) total = paging.total;
    return h("p", {
      class: "pagination-summary",
      text: `${fmtNumber(total)} resultados`,
    });
  }

  let currentPage = paging.page;
  if (currentPage === undefined || currentPage === null) currentPage = 1;
  const page = Number(currentPage);
  const params = new URLSearchParams(location.search);

  function createTarget(nextPage) {
    const nextParams = new URLSearchParams(params);
    nextParams.set("page", String(nextPage));
    return `${currentHref}?${nextParams}`;
  }

  const links = [];
  if (page > 1) {
    links.push(link("Anterior", createTarget(page - 1), "button button--secondary"));
  }
  if (page < paging.totalPaginas) {
    links.push(link("Siguiente", createTarget(page + 1), "button button--secondary"));
  }

  return h("nav", { class: "pagination", "aria-label": "Paginación" }, [
    h("span", {
      text: `${fmtNumber(paging.total)} resultados · Página ${page} de ${paging.totalPaginas}`,
    }),
    ...links,
  ]);
}

export function barRow(label, value, accessibleValue, scaleMax = value) {
  const maximum = Math.max(1, Number(scaleMax ?? 0));
  let shownValue = text(accessibleValue);

  if (typeof accessibleValue === "number") {
    shownValue = fmtNumber(accessibleValue);
  }

  return h("div", { class: "bar-row" }, [
    h("div", { class: "bar-label" }, [
      h("span", { text: text(label) }),
      h("strong", { text: shownValue }),
    ]),
    h("progress", {
      class: "bar-progress",
      max: maximum,
      value: Number(value ?? 0),
      "aria-label": `${label}: ${shownValue}`,
    }),
  ]);
}

export function getFilters(keys) {
  const params = new URLSearchParams(location.search);
  const filtros = {};

  for (const key of keys) {
    filtros[key] = params.get(key) || "";
  }

  return filtros;
}

export function filterForm(keys, title = "Filtros") {
  const filters = getFilters(keys);
  const fields = [];

  if (keys.includes("fechaInicio")) {
    fields.push(field("Desde", "fechaInicio", { type: "date", value: filters.fechaInicio }));
  }
  if (keys.includes("fechaFin")) {
    fields.push(field("Hasta", "fechaFin", { type: "date", value: filters.fechaFin }));
  }
  if (keys.includes("categoriaId")) {
    const categoryField = field("Categoría", "categoriaId", {
      value: filters.categoriaId,
      select: [],
      placeholder: "Todas",
    });
    fillSelect(categoryField.querySelector("select"), opcionesCategorias, filters.categoriaId, "Todas");
    fields.push(categoryField);
  }
  if (keys.includes("prioridad")) {
    fields.push(field("Prioridad", "prioridad", {
      value: filters.prioridad,
      select: PRIORIDADES.map((value) => ({ value, label: PRIORIDAD_LABELS[value] })),
    }));
  }
  if (keys.includes("estado")) {
    fields.push(field("Estado", "estado", {
      value: filters.estado,
      select: ESTADOS.map((value) => ({ value, label: ESTADO_LABELS[value] })),
    }));
  }
  if (keys.includes("busqueda")) {
    fields.push(field("Buscar", "busqueda", {
      value: filters.busqueda,
      placeholder: "Título, problema o síntomas",
    }));
  }
  if (keys.includes("soloElegibles")) {
    fields.push(h("label", { class: "checkbox-field" }, [
      h("input", {
        type: "checkbox",
        name: "soloElegibles",
        value: "true",
        checked: filters.soloElegibles === "true",
      }),
      h("span", { text: "Solo elegibles para RAG" }),
    ]));
  }

  return h("form", {
    class: "filters panel",
    "data-action": "filters",
    "data-route": location.pathname,
  }, [
    h("h2", { class: "sr-only", text: title }),
    h("div", { class: "filter-grid" }, fields),
    h("div", { class: "filter-actions" }, [
      button("Aplicar filtros", "", "primary", { type: "submit" }),
      link("Limpiar", location.pathname, "button button--ghost"),
    ]),
    h("p", { class: "form-error", role: "alert" }),
  ]);
}
