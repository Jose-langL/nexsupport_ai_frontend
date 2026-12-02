
import { h, dataOf, fmtNumber } from "../../core/dom.js";
import { analiticaApi } from "../../api/analitica.js";
import { badge, button, card, emptyState, errorState, link, loadingState, pageHeader } from "../../ui/base.js";
import { barRow, filterForm, getFilters } from "../../ui/data.js";
import { setConnectionFrom } from "../../ui/connection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad"];


export async function renderDashboard(main) {
  main.replaceChildren(dashboardPage(loadingState()));
  try {
    const result = dataOf(await analiticaApi.dashboard(getFilters(FILTER_KEYS)));
    main.replaceChildren(dashboardPage(...dashboardContent(result)));
  } catch (error) {
    main.replaceChildren(dashboardPage(errorState(error, () => renderDashboard(main))));
    setConnectionFrom(error);
  }
}


function dashboardPage(...children) {
  return h("div", { class: "page" }, [
    pageHeader("Dashboard", "Estado de incidentes y efectividad del asistente.", [button("Actualizar", "refresh-page", "secondary")]),
    filterForm(FILTER_KEYS),
    ...children,
  ]);
}


function dashboardContent(result) {
  const summary = result?.resumen ?? {};
  const hasSeries = Boolean(result?.tendenciaSemanal?.length || result?.porCategoria?.length);
  if (!result || (!summary.total && !hasSeries)) {
    return [emptyState("No hay datos en el rango seleccionado", "Ajusta las fechas o limpia los filtros.", link("Limpiar filtros", "/dashboard", "button button--secondary"))];
  }
  return [
    kpiGrid(summary),
    h("div", { class: "dashboard-grid" }, [
      trendCard(result.tendenciaSemanal ?? []),
      categoryCard(result.porCategoria ?? []),
      stateCard(summary.porEstado ?? []),
      ragCard(result.efectividadRag ?? []),
      ratingCard(result.calificaciones ?? {}),
    ]),
  ];
}

function kpiGrid(summary) {
  const kpis = [
    ["Total incidentes", summary.total, "incidentes"],
    ["Abiertos", summary.abiertos, "incidentes"],
    ["En progreso", summary.enProgreso, "incidentes"],
    ["Resueltos", summary.resueltos, "incidentes"],
    ["Cerrados", summary.cerrados, "incidentes"],
    ["Resolución", summary.porcentajeResolucion === undefined ? null : `${fmtNumber(summary.porcentajeResolucion)} %`, "porcentaje del backend"],
    ["Tiempo promedio", summary.promedioHoras === undefined ? null : `${fmtNumber(summary.promedioHoras)} h`, "horas del backend"],
  ];
  return h("section", { class: "kpi-grid", "aria-label": "Indicadores" }, kpis.map(([label, value, hint]) => h("article", { class: "kpi-card" }, [
    h("span", { class: "kpi-label", text: label }),
    h("strong", { class: "kpi-value", text: value === null || value === undefined ? "Sin datos" : String(value) }),
    h("span", { class: "kpi-hint", text: hint }),
  ])));
}

function trendCard(trend) {
  if (!trend.length) return card("Tendencia semanal", emptyState("Sin datos de tendencia", "El backend no devolvió semanas para este rango."));
  const max = Math.max(1, ...trend.map((item) => Number(item.total ?? 0)));
  return card("Tendencia semanal", h("div", { class: "bar-list" }, trend.map((item) => barRow(item.semana, item.total, item.total, max))));
}

function categoryCard(categories) {
  if (!categories.length) return card("Incidentes por categoría", emptyState("Sin datos por categoría", "No hay categorías para mostrar."));
  const max = Math.max(1, ...categories.map((item) => Number(item.total ?? 0)));
  return card("Incidentes por categoría", h("div", { class: "bar-list" }, categories.map((item) => {
    const percent = item.porcentaje === undefined ? "sin porcentaje" : `${fmtNumber(item.porcentaje)} %`;
    return barRow(item.categoria, item.total, `${fmtNumber(item.total)} · ${percent}`, max);
  })));
}

function stateCard(states) {
  if (!states.length) return card("Distribución por estado", emptyState("Sin estados", "El backend no devolvió distribución."));
  return card("Distribución por estado", h("div", { class: "data-list" }, states.map((item) => h("div", { class: "data-row" }, [
    badge(item.estado),
    h("strong", { text: fmtNumber(item.total) }),
  ]))));
}

function ragCard(efectividad) {
  if (!efectividad.length) return card("Efectividad del asistente", emptyState("Sin consultas RAG", "No hay consultas en este periodo."));
  return card("Efectividad del asistente", h("div", { class: "data-list" }, efectividad.map((item) => h("div", { class: "data-row" }, [
    badge(item.estado),
    h("span", { text: `${fmtNumber(item.total)} consultas` }),
    h("strong", { text: item.porcentaje === undefined ? "Sin porcentaje" : `${fmtNumber(item.porcentaje)} %` }),
  ]))));
}

function ratingCard(ratings) {
  const histogram = ratings.histograma ?? [];
  if (!histogram.length) return card("Calificaciones", emptyState("Sin calificaciones", "No hay evaluaciones para mostrar."));
  const max = Math.max(1, ...histogram.map((item) => Number(item.total ?? 0)));
  const average = ratings.promedio === undefined ? "Sin promedio" : fmtNumber(ratings.promedio);
  return card("Calificaciones", h("div", {}, [
    h("p", { class: "rating-summary", text: `${average} · ${fmtNumber(ratings.total)} calificaciones` }),
    h("div", { class: "bar-list" }, histogram.map((item) => barRow(`${item.puntuacion} estrellas`, item.total, item.total, max))),
  ]));
}
