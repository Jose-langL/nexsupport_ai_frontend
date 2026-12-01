import { navigate } from "../core/navigation.js";
import { saveSession } from "../core/session.js";
import { setConnection } from "../ui/connection.js";
import { closeMobileMenu } from "../ui/shell.js";
import { showToast } from "../ui/toast.js";
import { handleAction } from "./actions.js";
import { handleKeydown } from "./keyboard.js";
import { handleSubmit } from "./submit.js";

export function registerEventHandlers() {
  document.addEventListener("click", handleLinkClick);
  document.addEventListener("click", handleAction);
  document.addEventListener("submit", handleSubmit);
  document.addEventListener("input", clearFieldErrors);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("auth:expired", handleSessionExpired);
  window.addEventListener("online", () => setConnection(true));
  window.addEventListener("offline", () => setConnection(false));
}

function handleLinkClick(event) {
  const anchor = event.target.closest("a[data-link]");
  const modifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;

  if (!anchor || anchor.origin !== location.origin || modifiedClick) return;

  event.preventDefault();
  navigate(anchor.pathname + anchor.search + anchor.hash);
  closeMobileMenu(false);
}

function clearFieldErrors(event) {
  const input = event.target;
  if (!input.matches("input, textarea, select")) return;

  input.removeAttribute("aria-invalid");

  if (input.id) {
    const message = document.getElementById(`${input.id}-error`);
    if (message) message.textContent = "";
  }

  const form = input.closest("form");
  const formMessage = form ? form.querySelector(".form-error") : null;
  if (formMessage) formMessage.textContent = "";
}

function handleSessionExpired() {
  saveSession(null);
  const returnPath = location.pathname + location.search;
  navigate(`/login?redirect=${encodeURIComponent(returnPath)}`, { replace: true });
  showToast("Sesión expirada. Inicia sesión de nuevo.", "warning");
}
