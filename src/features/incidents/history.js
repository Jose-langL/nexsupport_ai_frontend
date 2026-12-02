import { h, escapePath, fmtDate, listOf, text } from "../../core/dom.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, button, emptyState, link } from "../../ui/base.js";

export async function renderHistory(id) {
  const response = await incidentesApi.asistencias(id);
  const items = listOf(response);

  items.sort(function (first, second) {
    return new Date(second.fecha) - new Date(first.fecha);
  });

  if (!items.length) {
    return emptyState(
      "Este incidente no tiene consultas al asistente",
      "Haz una consulta para crear el primer registro.",
      link("Ir al asistente", `/incidentes/${escapePath(id)}?tab=asistente`, "button button--primary"),
    );
  }

  const historyItems = [];
  for (const item of items) historyItems.push(createHistoryItem(item));
  return h("div", { class: "timeline" }, historyItems);
}

function createHistoryItem(item) {
  const answer = item.respuesta;
  let responseId = item.respuestaId;
  if (answer && answer.respuestaId !== undefined && answer.respuestaId !== null) {
    responseId = answer.respuestaId;
  } else if (answer && answer.id !== undefined && answer.id !== null) {
    responseId = answer.id;
  }

  let ratings = item.calificaciones;
  if (!ratings && answer) ratings = answer.calificaciones;
  if (!ratings) ratings = [];

  const ratingRows = [];
  for (const rating of ratings) {
    let comment = "";
    if (rating.comentario) comment = ` · ${rating.comentario}`;

    const row = h("div", { class: "rating-history-row" }, [
      h("p", {
        class: "rating-line",
        text: `Calificación ${rating.puntuacion} de 5${comment} · ${fmtDate(rating.fecha)}`,
      }),
    ]);

    if (responseId) {
      row.append(button("Actualizar calificación", "open-rating", "ghost", {
        "data-response-id": responseId,
        "data-score": rating.puntuacion,
        "data-comment": rating.comentario ?? "",
      }));
    }

    ratingRows.push(row);
  }

  const titleId = item.consultaId ?? item.id;
  const children = [
    h("div", { class: "timeline-head" }, [
      h("div", {}, [
        h("strong", { text: `Consulta #${text(titleId)}` }),
        h("time", { datetime: item.fecha, text: fmtDate(item.fecha) }),
      ]),
      badge(item.estado),
    ]),
    h("p", { class: "question-text", text: text(item.pregunta) }),
  ];

  if (answer) {
    const answerText = answer.texto ?? answer.solucionSugerida;
    const answerContent = [
      h("h3", { text: "Respuesta" }),
      h("p", { text: text(answerText) }),
    ];

    if (answer.fuentes?.length) {
      const sources = [];
      for (const source of answer.fuentes) {
        const percent = Math.round(Number(source.similitud) * 100);
        sources.push(`${source.titulo} (${percent} %)`);
      }
      answerContent.push(h("p", { text: `Fuentes: ${sources.join(" · ")}` }));
    }

    answerContent.push(h("p", { class: "field-hint", text: `Respuesta #${text(responseId)}` }));
    children.push(h("div", { class: "history-answer" }, answerContent));
  } else {
    children.push(h("p", {
      class: "field-hint",
      text: "Esta consulta no tiene una respuesta disponible.",
    }));
  }

  children.push(...ratingRows);
  if (!ratings.length && responseId) {
    children.push(button("Calificar respuesta", "open-rating", "secondary", {
      "data-response-id": responseId,
    }));
  }

  return h("article", { class: "timeline-item" }, children);
}
