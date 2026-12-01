import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, emptyState, link } from "../../ui/base.js";
import { dataTable, getFilters, pagination } from "../../ui/data.js";
import { renderCollection } from "../../ui/collection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad", "estado"];

export function renderIncidentList(main) {
  const filters = getFilters(FILTER_KEYS);
  const params = new URLSearchParams(location.search);
  const currentPage = params.get("page") || 1;

  return renderCollection(main, {
    title: "Incidentes",
    description: "Registra problemas y sigue su resolución.",
    filters: FILTER_KEYS,
    actions: [link("Nuevo incidente", "/incidentes/nuevo", "button button--primary")],
    load: function () {
      return incidentesApi.listar({ ...filters, page: currentPage, limit: 20 });
    },
    content: function (body) {
      return createIncidentTable(body, filters);
    },
  });
}

function createIncidentTable(body, filters) {
  const incidents = listOf(body);
  const hasFilters = Object.values(filters).some(Boolean);

  if (!incidents.length) {
    let title = "Aún no hay incidentes";
    let action = link("Crear incidente", "/incidentes/nuevo", "button button--primary");

    if (hasFilters) {
      title = "No hay resultados con estos filtros";
      action = link("Limpiar filtros", "/incidentes", "button button--secondary");
    }

    return emptyState(title, "Puedes cambiar los filtros o registrar un incidente.", action);
  }

  const rows = [];
  for (const incident of incidents) {
    let categoryName = "—";
    if (incident.categoria && incident.categoria.nombre !== undefined && incident.categoria.nombre !== null) {
      categoryName = incident.categoria.nombre;
    }

    let userName = `#${text(incident.usuarioId)}`;
    if (incident.usuario && incident.usuario.nombre !== undefined && incident.usuario.nombre !== null) {
      userName = incident.usuario.nombre;
    }

    const incidentUrl = `/incidentes/${escapePath(incident.id)}`;
    rows.push(h("tr", {}, [
      h("td", {}, link(`#${incident.id}`, incidentUrl, "table-link")),
      h("td", {}, link(text(incident.titulo), incidentUrl, "table-link")),
      h("td", { text: categoryName }),
      h("td", {}, badge(incident.prioridad)),
      h("td", {}, badge(incident.estado)),
      h("td", { text: fmtDate(incident.fechaCreacion) }),
      h("td", { text: userName }),
    ]));
  }

  return h("div", {}, [
    dataTable("Incidentes", ["ID", "Título", "Categoría", "Prioridad", "Estado", "Creado", "Responsable"], rows),
    pagination(body?.paginacion, "/incidentes"),
  ]);
}
