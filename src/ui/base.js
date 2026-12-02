import { h, text } from "../core/dom.js";
import { errorMessage } from "../api/errors.js";

const BADGE_LABELS = {
  ABIERTO: "Abierto",
  EN_PROGRESO: "En progreso",
  RESUELTO: "Resuelto",
  CERRADO: "Cerrado",
  RESPONDIDA: "Respondida",
  SIN_RESULTADOS: "Sin resultados",
  PENDIENTE: "Pendiente",
  ERROR: "Error",
  BAJA: "Baja",
  MEDIA: "Media",
  ALTA: "Alta",
  CRITICA: "Crítica",
};

const BADGE_TONES = {
  ABIERTO: "info",
  PENDIENTE: "info",
  EN_PROGRESO: "warning",
  SIN_RESULTADOS: "warning",
  RESUELTO: "success",
  RESPONDIDA: "success",
  CERRADO: "neutral",
  ERROR: "danger",
  BAJA: "neutral",
  MEDIA: "info",
  ALTA: "warning",
  CRITICA: "danger",
};

export function button(label, action, variant = "secondary", attrs = {}) {
  const attributes = {
    type: attrs.type ?? "button",
    class: `button button--${variant}`,
    "data-action": action,
    ...attrs,
  };
  return h("button", attributes, label);
}

export function link(label, href, className = "") {
  return h("a", { href, class: className, "data-link": "" }, label);
}

export function pageHeader(title, description, actions = []) {
  const headingContent = [h("h1", { text: title })];

  if (description) {
    headingContent.push(h("p", { class: "page-description", text: description }));
  }

  return h("header", { class: "page-header" }, [
    h("div", {}, headingContent),
    h("div", { class: "page-actions" }, actions),
  ]);
}

export function badge(value, kind = "neutral") {
  let tone = kind;
  if (kind === "neutral") tone = BADGE_TONES[value] || "neutral";

  const label = BADGE_LABELS[value] || text(value);
  return h("span", { class: `badge badge--${tone}` }, label);
}

export function card(title, body, extraClass = "") {
  const className = `panel ${extraClass}`.trim();
  const children = [];

  if (title) children.push(h("h2", { class: "panel-title", text: title }));
  children.push(body);

  return h("section", { class: className }, children);
}

export function notice(message, type = "info", action = null) {
  const role = type === "danger" ? "alert" : "status";
  return h("div", { class: `notice notice--${type}`, role }, [
    h("span", { text: message }),
    action,
  ]);
}

export function emptyState(title, detail, action = null) {
  return h("div", { class: "state-card" }, [
    h("span", { class: "state-mark", "aria-hidden": "true", text: "—" }),
    h("h2", { text: title }),
    h("p", { text: detail }),
    action,
  ]);
}

export function loadingState(label = "Cargando información") {
  return h("div", {
    class: "loading-state",
    role: "status",
    "aria-label": label,
  }, [
    h("span", { class: "spinner", "aria-hidden": "true" }),
    h("span", { text: label }),
  ]);
}

export function errorState(error, retry) {
  return h("div", { class: "state-card state-card--error", role: "alert" }, [
    h("span", { class: "state-mark", "aria-hidden": "true", text: "!" }),
    h("h2", { text: "No pudimos cargar la información" }),
    h("p", { text: errorMessage(error) }),
    h("p", { class: "error-code", text: `Código: ${error?.code ?? "ERROR_INTERNO"}` }),
    h("button", {
      type: "button",
      class: "button button--primary",
      onClick: retry,
    }, "Reintentar"),
  ]);
}

export function meta(label, value) {
  return h("div", {}, [h("dt", { text: label }), h("dd", { text: value })]);
}
