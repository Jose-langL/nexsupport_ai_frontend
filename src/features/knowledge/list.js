import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { isAdmin } from "../../core/session.js";
import { articulosApi } from "../../api/articulos.js";
import { badge, button, emptyState, link } from "../../ui/base.js";
import { dataTable, getFilters, pagination } from "../../ui/data.js";
import { renderCollection } from "../../ui/collection.js";

const FILTER_KEYS = ["busqueda", "soloElegibles"];

export function renderKnowledge(main) {
  const filters = getFilters(FILTER_KEYS);
  const params = new URLSearchParams(location.search);
  const currentPage = params.get("page") || 1;
  const actions = [];

  if (isAdmin()) {
    actions.push(link("Nuevo artículo", "/conocimiento/nuevo", "button button--primary"));
    actions.push(button("Reindexar todo", "reindex-all", "secondary"));
  }

  return renderCollection(main, {
    title: "Base de conocimiento",
    description: "Consulta soluciones documentadas y su estado de elegibilidad para el asistente.",
    filters: FILTER_KEYS,
    actions,
    load: function () {
      return articulosApi.listar({ ...filters, page: currentPage, limit: 20 });
    },
    content: function (body) {
      return createArticleTable(body, filters);
    },
  });
}

function createArticleTable(body, filters) {
  const articles = listOf(body);

  if (!articles.length) {
    let title = "La base de conocimiento está vacía";
    let action = isAdmin()
      ? link("Crear artículo", "/conocimiento/nuevo", "button button--primary")
      : null;

    if (filters.busqueda) {
      title = `No se encontraron artículos para “${filters.busqueda}”`;
      action = link("Limpiar búsqueda", "/conocimiento", "button button--secondary");
    }

    return emptyState(title, "Prueba otra búsqueda o limpia los filtros.", action);
  }

  const rows = [];
  for (const article of articles) {
    const articleUrl = `/conocimiento/${escapePath(article.id)}`;
    const updatedDate = article.fechaActualizacion ?? article.fechaCreacion;

    let activeLabel = "Inactivo";
    let activeTone = "neutral";
    if (article.activo) {
      activeLabel = "Activo";
      activeTone = "success";
    }

    let verifiedLabel = "Sin verificar";
    let verifiedTone = "warning";
    if (article.verificado) {
      verifiedLabel = "Verificado";
      verifiedTone = "success";
    }

    let eligibleLabel = "No elegible";
    let eligibleTone = "warning";
    if (article.elegibleRag) {
      eligibleLabel = "Elegible";
      eligibleTone = "success";
    }

    rows.push(h("tr", {}, [
      h("td", {}, link(text(article.titulo), articleUrl, "table-link")),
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
