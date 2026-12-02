import { h } from "../core/dom.js";
import { button, emptyState, link } from "../ui/base.js";

export function renderForbidden() {
  const actions = h("div", { class: "state-actions" }, [
    link("Volver al dashboard", "/dashboard", "button button--primary"),
    button("Iniciar sesión con otra cuenta", "logout", "secondary"),
  ]);

  return emptyState(
    "No tienes permiso para esta sección",
    "La pantalla requiere el rol Administrador.",
    actions,
  );
}

export function renderNotFound() {
  const actions = h("div", { class: "state-actions" }, [
    link("Ir al dashboard", "/dashboard", "button button--primary"),
    button("Volver atrás", "go-back"),
  ]);

  return emptyState(
    "Esta página no existe",
    "Revisa el enlace o vuelve al inicio.",
    actions,
  );
}
