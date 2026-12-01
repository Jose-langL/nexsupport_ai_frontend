import { h, dataOf, fmtNumber } from "../../core/dom.js";
import { analiticaApi } from "../../api/analitica.js";
import { badge, button, card, emptyState, errorState, link, loadingState, pageHeader } from "../../ui/base.js";
import { barRow, filterForm, getFilters } from "../../ui/data.js";
import { setConnectionFrom } from "../../ui/connection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad"];

export async function renderDashboard(main) {
  main.replaceChildren(createDashboardPage(loadingState()));

  try {
    const response = await analiticaApi.dashboard(getFilters(FILTER_KEYS));
    const data = dataOf(response);
    main.replaceChildren(createDashboardPage(...createDashboardContent(data)));
  } catch (error) {
    const retry = function () {
      renderDashboard(main);
    };
    main.replaceChildren(createDashboardPage(errorState(error, retry)));
    setConnectionFrom(error);
  }
}

function createDashboardPage(...children) {
  return h("div", { class: "page" }, [
    pageHeader("Dashboard", "Estado de incidentes y efectividad del asistente.", [
      button("Actualizar", "refresh-page", "secondary"),
    ]),
    filterForm(FILTER_KEYS),
    ...children,
  ]);
}

function createDashboardContent(data) {
  const summary = data?.resumen || {};
  const hasTrends = data?.tendenciaSemanal?.length > 0;
  const hasCategories = data?.porCategoria?.length > 0;

  if (!data || (!summary.total && !hasTrends && !hasCategories)) {
    const cleanLink = link("Limpiar filtros", "/dashboard", "button button--secondary");
    return [emptyState(
      "No hay datos en el rango seleccionado",
      "Ajusta las fechas o limpia los filtros.",
      cleanLink,
    )];
  }

  return [
    createKpiGrid(summary),
    h("div", { class: "dashboard-grid" }, [
      createTrendCard(data.tendenciaSemanal || []),
      createCategoryCard(data.porCategoria || []),
      createStateCard(summary.porEstado || []),
      createRagCard(data.efectividadRag || []),
      createRatingCard(data.calificaciones || {}),
    ]),
  ];
}

function createKpiGrid(summary) {
  const values = [
    ["Total incidentes", summary.total, "incidentes"],
    ["Abiertos", summary.abiertos, "incidentes"],
    ["En progreso", summary.enProgreso, "incidentes"],
    ["Resueltos", summary.resueltos, "incidentes"],
    ["Cerrados", summary.cerrados, "incidentes"],
    ["Resolución", summary.porcentajeResolucion === undefined ? null : `${fmtNumber(summary.porcentajeResolucion)} %`, "porcentaje del backend"],
    ["Tiempo promedio", summary.promedioHoras === undefined ? null : `${fmtNumber(summary.promedioHoras)} h`, "horas del backend"],
  ];
  const cards = [];

  for (const [label, value, hint] of values) {
    let shownValue = "Sin datos";
    if (value !== null && value !== undefined) shownValue = String(value);

    cards.push(h("article", { class: "kpi-card" }, [
      h("span", { class: "kpi-label", text: label }),
      h("strong", { class: "kpi-value", text: shownValue }),
      h("span", { class: "kpi-hint", text: hint }),
    ]));
  }

  return h("section", { class: "kpi-grid", "aria-label": "Indicadores" }, cards);
}

function createTrendCard(trends) {
  if (!trends.length) {
    return card("Tendencia semanal", emptyState("Sin datos de tendencia", "El backend no devolvió semanas para este rango."));
  }

  let maximum = 1;
  for (const item of trends) maximum = Math.max(maximum, Number(item.total ?? 0));
  const rows = [];

  for (const item of trends) {
    rows.push(barRow(item.semana, item.total, item.total, maximum));
  }

  return card("Tendencia semanal", h("div", { class: "bar-list" }, rows));
}

function createCategoryCard(categories) {
  if (!categories.length) {
    return card("Incidentes por categoría", emptyState("Sin datos por categoría", "No hay categorías para mostrar."));
  }

  let maximum = 1;
  for (const item of categories) maximum = Math.max(maximum, Number(item.total ?? 0));
  const rows = [];

  for (const item of categories) {
    let percent = "sin porcentaje";
    if (item.porcentaje !== undefined) percent = `${fmtNumber(item.porcentaje)} %`;
    rows.push(barRow(item.categoria, item.total, `${fmtNumber(item.total)} · ${percent}`, maximum));
  }

  return card("Incidentes por categoría", h("div", { class: "bar-list" }, rows));
}

function createStateCard(states) {
  if (!states.length) {
    return card("Distribución por estado", emptyState("Sin estados", "El backend no devolvió distribución."));
  }

  const rows = [];
  for (const item of states) {
    rows.push(h("div", { class: "data-row" }, [
      badge(item.estado),
      h("strong", { text: fmtNumber(item.total) }),
    ]));
  }

  return card("Distribución por estado", h("div", { class: "data-list" }, rows));
}

function createRagCard(results) {
  if (!results.length) {
    return card("Efectividad del asistente", emptyState("Sin consultas RAG", "No hay consultas en este periodo."));
  }

  const rows = [];
  for (const item of results) {
    let percent = "Sin porcentaje";
    if (item.porcentaje !== undefined) percent = `${fmtNumber(item.porcentaje)} %`;

    rows.push(h("div", { class: "data-row" }, [
      badge(item.estado),
      h("span", { text: `${fmtNumber(item.total)} consultas` }),
      h("strong", { text: percent }),
    ]));
  }

  return card("Efectividad del asistente", h("div", { class: "data-list" }, rows));
}

function createRatingCard(ratings) {
  const histogram = ratings.histograma || [];
  if (!histogram.length) {
    return card("Calificaciones", emptyState("Sin calificaciones", "No hay evaluaciones para mostrar."));
  }

  let maximum = 1;
  for (const item of histogram) maximum = Math.max(maximum, Number(item.total ?? 0));

  let average = "Sin promedio";
  if (ratings.promedio !== undefined) average = fmtNumber(ratings.promedio);

  const rows = [];
  for (const item of histogram) {
    rows.push(barRow(`${item.puntuacion} estrellas`, item.total, item.total, maximum));
  }

  return card("Calificaciones", h("div", {}, [
    h("p", { class: "rating-summary", text: `${average} · ${fmtNumber(ratings.total)} calificaciones` }),
    h("div", { class: "bar-list" }, rows),
  ]));
}
