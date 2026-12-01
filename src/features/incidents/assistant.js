import { h, escapePath, text } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { button, card, emptyState, link, notice, badge } from "../../ui/base.js";
import { errorMessage } from "../../api/errors.js";

export function assistantPanel(incidentId) {
  const form = h("form", {
    class: "assistant-form",
    "data-action": "ask-assistant",
    "data-id": incidentId,
    novalidate: true,
  }, [
    h("div", {}, [
      h("label", { for: "assistant-description", text: "Describe el problema" }),
      h("textarea", {
        id: "assistant-description",
        name: "descripcion",
        maxlength: "2000",
        rows: "4",
        placeholder: "Incluye el mensaje de error, sistema afectado y qué has intentado…",
        required: true,
        "aria-describedby": "assistant-description-help assistant-description-error",
      }),
      h("small", {
        id: "assistant-description-help",
        class: "field-hint",
        "data-counter": "",
        text: "0 / 2000",
      }),
      h("p", {
        class: "field-error",
        id: "assistant-description-error",
        "aria-live": "polite",
      }),
    ]),
    button("Consultar al asistente", "", "primary", { type: "submit" }),
  ]);

  const description = form.querySelector("textarea");
  const counter = form.querySelector("[data-counter]");
  description.addEventListener("input", function () {
    counter.textContent = `${description.value.length} / 2000`;
    state.assistantQuestion = description.value;
  });

  let result;
  if (state.assistantResult) {
    result = renderAssistantResult(state.assistantResult);
  } else {
    result = emptyState(
      "Pregunta al asistente",
      "La respuesta incluirá la solución sugerida y los artículos que la respaldan.",
    );
  }

  const content = h("div", {}, [form, result]);
  return h("div", { class: "assistant-layout" }, [card("Consultar al asistente", content)]);
}

export function renderAssistantResult(result) {
  if (result.error) {
    const retryButton = button("Reintentar", "retry-assistant", "secondary");
    return h("div", { class: "assistant-result" }, [
      notice(`${errorMessage(result.error)} La consulta puede haber quedado registrada como error.`, "danger", retryButton),
    ]);
  }

  if (result.estado === "SIN_RESULTADOS") {
    return notice("No encontramos artículos suficientemente relevantes. Añade detalles del error o reformula la consulta.", "warning");
  }

  if (result.estado !== "RESPONDIDA") {
    return notice("La consulta está pendiente.", "info");
  }

  const sources = [];
  if (Array.isArray(result.fuentes)) {
    sources.push(...result.fuentes);
    sources.sort(function (first, second) {
      return Number(second.similitud) - Number(first.similitud);
    });
  }

  const sections = [
    h("div", { class: "result-heading" }, [
      h("div", {}, [
        h("span", { class: "eyebrow", text: `Consulta #${text(result.consultaId)}` }),
        h("h2", { text: "Solución sugerida" }),
      ]),
      badge(result.estado),
    ]),
    h("p", {
      class: "solution-text",
      text: text(result.solucionSugerida, "El asistente no devolvió una solución."),
    }),
  ];

  if (result.pasos?.length) {
    const steps = [];
    for (const step of result.pasos) steps.push(h("li", { text: step }));
    sections.push(h("div", {}, [
      h("h3", { text: "Pasos recomendados" }),
      h("ol", { class: "steps" }, steps),
    ]));
  }

  sections.push(createSourcesSection(sources));

  if (result.respuestaId) {
    sections.push(h("div", { class: "rating-cta" }, [
      h("p", { text: "¿Fue útil esta respuesta?" }),
      button("Calificar respuesta", "open-rating", "secondary", {
        "data-response-id": result.respuestaId,
      }),
    ]));
  }

  return h("section", { class: "assistant-result", "aria-live": "polite" }, sections);
}

function createSourcesSection(sources) {
  if (!sources.length) {
    return h("div", {}, [
      h("h3", { text: "Fuentes (0)" }),
      h("p", { class: "field-hint", text: "El backend no devolvió fuentes." }),
    ]);
  }

  const cards = [];
  for (const source of sources) {
    cards.push(h("article", { class: "source-card" }, [
      h("div", {}, [
        h("h4", { text: source.titulo }),
        h("p", { text: `Similitud ${similarityLabel(source.similitud)}` }),
      ]),
      link("Ver artículo", `/conocimiento/${escapePath(source.articuloId)}`, "button button--ghost"),
    ]));
  }

  return h("div", {}, [
    h("h3", { text: `Fuentes (${sources.length})` }),
    h("div", { class: "source-list" }, cards),
  ]);
}

function similarityLabel(value) {
  const number = Number(value);
  if (value === null || value === undefined || !Number.isFinite(number)) return "Sin datos";
  return `${Math.round(number * 100)} %`;
}
