
import { h, text, fmtNumber } from "../core/dom.js";
import { CATEGORIAS_TEMPORALES, ESTADOS, ESTADO_LABELS, PRIORIDADES, PRIORIDAD_LABELS } from "../core/catalogs.js";
import { button, link, pageHeader } from "./base.js";
import { field } from "./forms.js";


export function dataTable(caption, headers, rows) {
  const table = h("table", { class: "data-table" });
  table.append(h("caption", { class: "sr-only", text: caption }));
  const headerCells = [];
  for (const item of headers) {
    headerCells.push(h("th", { scope: "col", text: item }));
  }
  table.append(h("thead", {}, h("tr", {}, headerCells)));

  const tableRows = [];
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


export function pagination(pagination, currentHref) {
  if (!pagination || pagination.totalPaginas <= 1) {
    let total = 0;
    if (pagination && pagination.total !== undefined && pagination.total !== null) total = pagination.total;
    return h("p", { class: "pagination-summary", text: `${fmtNumber(total)} resultados` });
  }
  let page = pagination.page;
  if (page === undefined || page === null) page = 1;
  page = Number(page);
  const params = new URLSearchParams(location.search);
  function target(next) {
    const copy = new URLSearchParams(params);
    copy.set("page", String(next));
    return `${currentHref}?${copy}`;
  }
  return h("nav", { class: "pagination", "aria-label": "Paginación" }, [
    h("span", { text: `${fmtNumber(pagination.total)} resultados · Página ${page} de ${pagination.totalPaginas}` }),
    page > 1 ? link("Anterior", target(page - 1), "button button--secondary") : null,
    page < pagination.totalPaginas ? link("Siguiente", target(page + 1), "button button--secondary") : null,
  ]);
}


export function barRow(label, value, accessibleValue, scaleMax = value) {
  const max = Math.max(1, Number(scaleMax ?? 0));
  const shown = typeof accessibleValue === "number" ? fmtNumber(accessibleValue) : text(accessibleValue);
  return h("div", { class: "bar-row" }, [
    h("div", { class: "bar-label" }, [h("span", { text: text(label) }), h("strong", { text: shown })]),
    h("progress", { class: "bar-progress", max, value: Number(value ?? 0), "aria-label": `${label}: ${shown}` }),
  ]);
}


export function getFilters(keys) {
  const params = new URLSearchParams(location.search);
  const filters = {};
  for (const key of keys) {
    let value = params.get(key);
    if (value === null) value = "";
    filters[key] = value;
  }
  return filters;
}


export function filterForm(keys, title = "Filtros") {
  const vals = getFilters(keys);
  const children = [];
  if (keys.includes("fechaInicio")) children.push(field("Desde", "fechaInicio", { type: "date", value: vals.fechaInicio }));
  if (keys.includes("fechaFin")) children.push(field("Hasta", "fechaFin", { type: "date", value: vals.fechaFin }));
  if (keys.includes("categoriaId")) {
    children.push(field("Categoría", "categoriaId", {
      value: vals.categoriaId,
      select: CATEGORIAS_TEMPORALES,
      hint: "Catálogo temporal: el backend aún no expone categorías.",
    }));
  }
  if (keys.includes("prioridad")) {
    children.push(field("Prioridad", "prioridad", { value: vals.prioridad, select: PRIORIDADES.map((value) => ({ value, label: PRIORIDAD_LABELS[value] })) }));
  }
  if (keys.includes("estado")) {
    children.push(field("Estado", "estado", { value: vals.estado, select: ESTADOS.map((value) => ({ value, label: ESTADO_LABELS[value] })) }));
  }
  if (keys.includes("busqueda")) children.push(field("Buscar", "busqueda", { value: vals.busqueda, placeholder: "Título, problema o síntomas" }));
  if (keys.includes("soloElegibles")) {
    children.push(h("label", { class: "checkbox-field" }, [
      h("input", { type: "checkbox", name: "soloElegibles", value: "true", checked: vals.soloElegibles === "true" }),
      h("span", { text: "Solo elegibles para RAG" }),
    ]));
  }
  return h("form", { class: "filters panel", "data-action": "filters", "data-route": location.pathname }, [
    h("h2", { class: "sr-only", text: title }),
    h("div", { class: "filter-grid" }, children),
    h("div", { class: "filter-actions" }, [button("Aplicar filtros", "", "primary", { type: "submit" }), link("Limpiar", location.pathname, "button button--ghost")]),
    h("p", { class: "form-error", role: "alert" }),
  ]);
}
