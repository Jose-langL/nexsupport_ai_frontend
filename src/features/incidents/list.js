
import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, emptyState, link } from "../../ui/base.js";
import { dataTable, getFilters, pagination } from "../../ui/data.js";
import { renderCollection } from "../../ui/collection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad", "estado"];

export function renderIncidentList(main) {
  const filters = getFilters(FILTER_KEYS);
  return renderCollection(main, {
    title: "Incidentes",
    description: "Registra problemas y sigue su resolución.",
    filters: FILTER_KEYS,
    actions: [link("Nuevo incidente", "/incidentes/nuevo", "button button--primary")],
    load: () => incidentesApi.listar({ ...filters, page: new URLSearchParams(location.search).get("page") ?? 1, limit: 20 }),
    content: (body) => incidentTable(body, filters),
  });
}

function incidentTable(body, filters) {
  const items = listOf(body);
  const hasFilters = Object.values(filters).some(Boolean);

  if (!items.length) {
    return emptyState(
      hasFilters ? "No hay resultados con estos filtros" : "Aún no hay incidentes",
      "Puedes cambiar los filtros o registrar un incidente.",
      hasFilters ? link("Limpiar filtros", "/incidentes", "button button--secondary") : link("Crear incidente", "/incidentes/nuevo", "button button--primary"),
    );
  }

  const rows = [];
  for (const item of items) {
    let categoryName = "—";
    if (item.categoria && item.categoria.nombre !== undefined && item.categoria.nombre !== null) {
      categoryName = item.categoria.nombre;
    }

    let userName = `#${text(item.usuarioId)}`;
    if (item.usuario && item.usuario.nombre !== undefined && item.usuario.nombre !== null) {
      userName = item.usuario.nombre;
    }

    const incidentUrl = `/incidentes/${escapePath(item.id)}`;
    const row = h("tr", {}, [
      h("td", {}, link(`#${item.id}`, incidentUrl, "table-link")),
      h("td", {}, link(text(item.titulo), incidentUrl, "table-link")),
      h("td", { text: categoryName }),
      h("td", {}, badge(item.prioridad)),
      h("td", {}, badge(item.estado)),
      h("td", { text: fmtDate(item.fechaCreacion) }),
      h("td", { text: userName }),
    ]);
    rows.push(row);
  }

  return h("div", {}, [
    dataTable("Incidentes", ["ID", "Título", "Categoría", "Prioridad", "Estado", "Creado", "Responsable"], rows),
    pagination(body?.paginacion, "/incidentes"),
  ]);
}
