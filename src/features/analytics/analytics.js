
import { h, dataOf, fmtNumber, listOf, text } from "../../core/dom.js";
import { analiticaApi } from "../../api/analitica.js";
import { badge, card, emptyState, errorState, loadingState, pageHeader } from "../../ui/base.js";
import { dataTable, filterForm, getFilters } from "../../ui/data.js";
import { setConnectionFrom } from "../../ui/connection.js";

const FILTER_KEYS = ["fechaInicio", "fechaFin", "categoriaId", "prioridad"];
const DESCRIPTION = "Indicadores por periodo, categoría y uso del asistente.";

export async function renderAnalytics(main) {
  const filters = getFilters(FILTER_KEYS);
  main.replaceChildren(analyticsPage([loadingState()]));

  try {
    const [summaryBody, trendBody, categoryBody, ragBody, ratingBody] = await Promise.all([
      analiticaApi.resumen(filters),
      analiticaApi.tendencia(filters),
      analiticaApi.categorias(filters),
      analiticaApi.rag(filters),
      analiticaApi.calificaciones(filters),
    ]);
    const summary = dataOf(summaryBody) ?? {};
    const ratings = dataOf(ratingBody) ?? {};

    main.replaceChildren(analyticsPage([
      summaryCard(summary),
      trendCard(listOf(trendBody)),
      categoryCard(listOf(categoryBody)),
      ragCard(listOf(ragBody)),
      ratingsCard(ratings),
    ]));
  } catch (error) {
    main.replaceChildren(analyticsPage([errorState(error, () => renderAnalytics(main))]));
    setConnectionFrom(error);
  }
}

function analyticsPage(sections) {
  return h("div", { class: "page" }, [
    pageHeader("Analítica", DESCRIPTION),
    filterForm(FILTER_KEYS),
    ...sections,
  ]);
}

function summaryCard(summary) {
  const items = [
    ["Total", summary.total],
    ["Abiertos", summary.abiertos],
    ["En progreso", summary.enProgreso],
    ["Resueltos", summary.resueltos],
    ["Cerrados", summary.cerrados],
    ["Resolución", summary.porcentajeResolucion === undefined ? null : `${summary.porcentajeResolucion} %`],
    ["Promedio", summary.promedioHoras === undefined ? null : `${summary.promedioHoras} h`],
  ];
  return card("Resumen", h("div", { class: "kpi-grid kpi-grid--compact" }, items.map(([label, value]) => h("article", { class: "kpi-card" }, [
    h("span", { class: "kpi-label", text: label }),
    h("strong", { class: "kpi-value", text: value === null || value === undefined ? "Sin datos" : String(value) }),
  ]))));
}

function trendCard(trend) {
  if (!trend.length) return card("Tendencia semanal", emptyState("Sin datos de tendencia", "No hay semanas para el periodo seleccionado."));
  return card("Tendencia semanal", dataTable("Tendencia semanal", ["Semana", "Incidentes"], trend.map((item) => h("tr", {}, [
    h("td", { text: text(item.semana) }),
    h("td", { text: fmtNumber(item.total) }),
  ]))));
}

function categoryCard(categories) {
  if (!categories.length) return card("Por categoría", emptyState("Sin datos por categoría", "No hay categorías para mostrar."));
  return card("Por categoría", dataTable("Incidentes por categoría", ["Categoría", "Total", "Porcentaje"], categories.map((item) => h("tr", {}, [
    h("td", { text: text(item.categoria) }),
    h("td", { text: fmtNumber(item.total) }),
    h("td", { text: item.porcentaje === undefined ? "Sin datos" : `${fmtNumber(item.porcentaje)} %` }),
  ]))));
}

function ragCard(rag) {
  if (!rag.length) return card("Asistente RAG", emptyState("Sin consultas RAG", "No hay consultas para este periodo."));
  return card("Asistente RAG", dataTable("Estados de consultas RAG", ["Estado", "Total", "Porcentaje"], rag.map((item) => h("tr", {}, [
    h("td", {}, badge(item.estado)),
    h("td", { text: fmtNumber(item.total) }),
    h("td", { text: item.porcentaje === undefined ? "Sin datos" : `${fmtNumber(item.porcentaje)} %` }),
  ]))));
}

function ratingsCard(ratings) {
  const histogram = ratings.histograma ?? [];
  if (!histogram.length) return card("Calificaciones", emptyState("Sin calificaciones", "No hay evaluaciones para mostrar."));
  const average = ratings.promedio === undefined ? "Sin datos" : fmtNumber(ratings.promedio);
  return card("Calificaciones", h("div", {}, [
    h("p", { class: "rating-summary", text: `Promedio: ${average} · Total: ${fmtNumber(ratings.total)}` }),
    dataTable("Histograma de calificaciones", ["Puntuación", "Total"], histogram.map((item) => h("tr", {}, [
      h("td", { text: `${item.puntuacion} de 5` }),
      h("td", { text: fmtNumber(item.total) }),
    ]))),
  ]));
}
