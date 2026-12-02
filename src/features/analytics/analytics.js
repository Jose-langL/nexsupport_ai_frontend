import { h, dataOf, fmtNumber, listOf, text } from "../../core/dom.js";
import { analiticaApi } from "../../api/analitica.js";
import { badge, card, emptyState, errorState, loadingState, pageHeader } from "../../ui/base.js";
import { dataTable, filterForm, getFilters } from "../../ui/data.js";
import { setConnectionFrom } from "../../ui/connection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad"];
const DESCRIPTION = "Indicadores por periodo, categoría y uso del asistente.";

export async function renderAnalytics(main) {
  const filters = getFilters(FILTER_KEYS);
  main.replaceChildren(createAnalyticsPage([loadingState()]));

  try {
    const responses = await Promise.all([
      analiticaApi.resumen(filters),
      analiticaApi.tendencia(filters),
      analiticaApi.categorias(filters),
      analiticaApi.rag(filters),
      analiticaApi.calificaciones(filters),
    ]);

    const summary = dataOf(responses[0]) || {};
    const trend = listOf(responses[1]);
    const categories = listOf(responses[2]);
    const rag = listOf(responses[3]);
    const ratings = dataOf(responses[4]) || {};

    main.replaceChildren(createAnalyticsPage([
      createSummaryCard(summary),
      createTrendCard(trend),
      createCategoryCard(categories),
      createRagCard(rag),
      createRatingsCard(ratings),
    ]));
  } catch (error) {
    const retry = function () {
      renderAnalytics(main);
    };
    main.replaceChildren(createAnalyticsPage([errorState(error, retry)]));
    setConnectionFrom(error);
  }
}

function createAnalyticsPage(sections) {
  return h("div", { class: "page" }, [
    pageHeader("Analítica", DESCRIPTION),
    filterForm(FILTER_KEYS),
    ...sections,
  ]);
}

function createSummaryCard(summary) {
  const items = [
    ["Total", summary.total],
    ["Abiertos", summary.abiertos],
    ["En progreso", summary.enProgreso],
    ["Resueltos", summary.resueltos],
    ["Cerrados", summary.cerrados],
    ["Resolución", summary.porcentajeResolucion === undefined ? null : `${summary.porcentajeResolucion} %`],
    ["Promedio", summary.promedioHoras === undefined ? null : `${summary.promedioHoras} h`],
  ];
  const cards = [];

  for (const [label, value] of items) {
    let shownValue = "Sin datos";
    if (value !== null && value !== undefined) shownValue = String(value);

    cards.push(h("article", { class: "kpi-card" }, [
      h("span", { class: "kpi-label", text: label }),
      h("strong", { class: "kpi-value", text: shownValue }),
    ]));
  }

  return card("Resumen", h("div", { class: "kpi-grid kpi-grid--compact" }, cards));
}

function createTrendCard(trend) {
  if (!trend.length) {
    return card("Tendencia semanal", emptyState("Sin datos de tendencia", "No hay semanas para el periodo seleccionado."));
  }

  const rows = [];
  for (const item of trend) {
    rows.push(h("tr", {}, [
      h("td", { text: text(item.semana) }),
      h("td", { text: fmtNumber(item.total) }),
    ]));
  }

  return card("Tendencia semanal", dataTable("Tendencia semanal", ["Semana", "Incidentes"], rows));
}

function createCategoryCard(categories) {
  if (!categories.length) {
    return card("Por categoría", emptyState("Sin datos por categoría", "No hay categorías para mostrar."));
  }

  const rows = [];
  for (const item of categories) {
    let percent = "Sin datos";
    if (item.porcentaje !== undefined) percent = `${fmtNumber(item.porcentaje)} %`;

    rows.push(h("tr", {}, [
      h("td", { text: text(item.categoria) }),
      h("td", { text: fmtNumber(item.total) }),
      h("td", { text: percent }),
    ]));
  }

  return card("Por categoría", dataTable("Incidentes por categoría", ["Categoría", "Total", "Porcentaje"], rows));
}

function createRagCard(results) {
  if (!results.length) {
    return card("Asistente RAG", emptyState("Sin consultas RAG", "No hay consultas para este periodo."));
  }

  const rows = [];
  for (const item of results) {
    let percent = "Sin datos";
    if (item.porcentaje !== undefined) percent = `${fmtNumber(item.porcentaje)} %`;

    rows.push(h("tr", {}, [
      h("td", {}, badge(item.estado)),
      h("td", { text: fmtNumber(item.total) }),
      h("td", { text: percent }),
    ]));
  }

  return card("Asistente RAG", dataTable("Estados de consultas RAG", ["Estado", "Total", "Porcentaje"], rows));
}

function createRatingsCard(ratings) {
  const histogram = ratings.histograma || [];
  if (!histogram.length) {
    return card("Calificaciones", emptyState("Sin calificaciones", "No hay evaluaciones para mostrar."));
  }

  let average = "Sin datos";
  if (ratings.promedio !== undefined) average = fmtNumber(ratings.promedio);

  const rows = [];
  for (const item of histogram) {
    rows.push(h("tr", {}, [
      h("td", { text: `${item.puntuacion} de 5` }),
      h("td", { text: fmtNumber(item.total) }),
    ]));
  }

  return card("Calificaciones", h("div", {}, [
    h("p", { class: "rating-summary", text: `Promedio: ${average} · Total: ${fmtNumber(ratings.total)}` }),
    dataTable("Histograma de calificaciones", ["Puntuación", "Total"], rows),
  ]));
}
