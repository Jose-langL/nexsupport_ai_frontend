
import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { isAdmin } from "../../core/session.js";
import { articulosApi } from "../../api/articulos.js";
import { badge, button, emptyState, link } from "../../ui/base.js";
import { dataTable, getFilters, pagination } from "../../ui/data.js";
import { renderCollection } from "../../ui/collection.js";

const FILTER_KEYS = ["busqueda", "soloElegibles"];

export function renderKnowledge(main) {
  const filters = getFilters(FILTER_KEYS);
  return renderCollection(main, {
    title: "Base de conocimiento",
    description: "Consulta soluciones documentadas y su estado de elegibilidad para el asistente.",
    filters: FILTER_KEYS,
    actions: [
      isAdmin() ? link("Nuevo artículo", "/conocimiento/nuevo", "button button--primary") : null,
      isAdmin() ? button("Reindexar todo", "reindex-all", "secondary") : null,
    ],
    load: () => articulosApi.listar({ ...filters, page: new URLSearchParams(location.search).get("page") ?? 1, limit: 20 }),
    content: (body) => articleTable(body, filters),
  });
}

function articleTable(body, filters) {
  const items = listOf(body);
  if (!items.length) {
    return emptyState(
      filters.busqueda ? `No se encontraron artículos para “${filters.busqueda}”` : "La base de conocimiento está vacía",
      "Prueba otra búsqueda o limpia los filtros.",
      filters.busqueda
        ? link("Limpiar búsqueda", "/conocimiento", "button button--secondary")
        : (isAdmin() ? link("Crear artículo", "/conocimiento/nuevo", "button button--primary") : null),
    );
  }

  const rows = [];
  for (const item of items) {
    const articleUrl = `/conocimiento/${escapePath(item.id)}`;
    let updatedDate = item.fechaActualizacion;
    if (updatedDate === undefined || updatedDate === null) updatedDate = item.fechaCreacion;

    let activeLabel = "Inactivo";
    let activeTone = "neutral";
    if (item.activo) {
      activeLabel = "Activo";
      activeTone = "success";
    }

    let verifiedLabel = "Sin verificar";
    let verifiedTone = "warning";
    if (item.verificado) {
      verifiedLabel = "Verificado";
      verifiedTone = "success";
    }

    let eligibleLabel = "No elegible";
    let eligibleTone = "warning";
    if (item.elegibleRag) {
      eligibleLabel = "Elegible";
      eligibleTone = "success";
    }

    rows.push(h("tr", {}, [
      h("td", {}, link(text(item.titulo), articleUrl, "table-link")),
      h("td", {}, badge(activeLabel, activeTone)),
      h("td", {}, badge(verifiedLabel, verifiedTone)),
      h("td", {}, badge(eligibleLabel, eligibleTone)),
      h("td", { text: fmtDate(updatedDate) }),
      h("td", {}, link("Ver", articleUrl, "button button--ghost")),
    ]));
  }

  return h("div", {}, [
    dataTable("Artículos de conocimiento", ["Título", "Activo", "Verificado", "Elegible RAG", "Actualizado", "Acción"], rows),
    pagination(body.paginacion, "/conocimiento"),
  ]);
}
