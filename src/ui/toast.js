import { h } from "../core/dom.js";
import { state } from "../core/state.js";
import { button } from "./base.js";

const TOAST_DURATION_MS = 5000;

export function showToast(message, kind = "success") {
  const host = document.querySelector("#toast-host");
  if (!host) return;

  window.clearTimeout(state.toastTimer);

  const toast = h("div", {
    class: `toast toast--${kind}`,
    role: "status",
    "aria-live": "polite",
  }, [
    h("span", { text: message }),
    button("Cerrar", "dismiss-toast", "icon", {
      "aria-label": "Cerrar notificación",
    }),
  ]);

  host.replaceChildren(toast);
  state.toastTimer = window.setTimeout(() => host.replaceChildren(), TOAST_DURATION_MS);
}

export function dismissToast() {
  const host = document.querySelector("#toast-host");
  if (host) host.replaceChildren();
}
