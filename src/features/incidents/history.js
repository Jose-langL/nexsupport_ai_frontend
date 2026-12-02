
import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, button, emptyState, link } from "../../ui/base.js";


export async function renderHistory(id) {
  const body = await incidentesApi.asistencias(id);
  const items = listOf(body).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  if (!items.length) {
    return emptyState(
      "Este incidente no tiene consultas al asistente",
      "Haz una consulta para crear el primer registro.",
      link(`/incidentes/${escapePath(id)}?tab=asistente`, "Ir al asistente", "button button--primary"),
    );
  }
  return h("div", { class: "timeline" }, items.map((item) => historyItem(item, id)));
}

function historyItem(item) {
  const responseId = item.respuesta?.respuestaId ?? item.respuesta?.id ?? item.respuestaId;
  const ratings = item.calificaciones ?? item.respuesta?.calificaciones ?? [];

  const ratingNodes = ratings.map((rating) => h("div", { class: "rating-history-row" }, [
    h("p", { class: "rating-line", text: `Calificación ${rating.puntuacion} de 5${rating.comentario ? ` · ${rating.comentario}` : ""} · ${fmtDate(rating.fecha)}` }),
    responseId
      ? button("Actualizar calificación", "open-rating", "ghost", { "data-response-id": responseId, "data-score": rating.puntuacion, "data-comment": rating.comentario ?? "" })
      : null,
  ]));

  return h("article", { class: "timeline-item" }, [
    h("div", { class: "timeline-head" }, [
      h("div", {}, [h("strong", { text: `Consulta #${text(item.consultaId ?? item.id)}` }), h("time", { datetime: item.fecha, text: fmtDate(item.fecha) })]),
      badge(item.estado),
    ]),
    h("p", { class: "question-text", text: text(item.pregunta) }),
    item.respuesta
      ? h("div", { class: "history-answer" }, [
        h("h3", { text: "Respuesta" }),
        h("p", { text: text(item.respuesta.texto ?? item.respuesta.solucionSugerida) }),
        item.respuesta.fuentes?.length
          ? h("p", { text: `Fuentes: ${item.respuesta.fuentes.map((source) => `${source.titulo} (${Math.round(Number(source.similitud) * 100)} %)`).join(" · ")}` })
          : null,
        h("p", { class: "field-hint", text: `Respuesta #${text(responseId)}` }),
      ])
      : h("p", { class: "field-hint", text: "Esta consulta no tiene una respuesta disponible." }),
    ...ratingNodes,
    !ratings.length && responseId ? button("Calificar respuesta", "open-rating", "secondary", { "data-response-id": responseId }) : null,
  ]);
}
