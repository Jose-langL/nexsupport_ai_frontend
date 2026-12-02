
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
  const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
  if (!anchor || anchor.origin !== location.origin || isModifiedClick) return;

  event.preventDefault();
  navigate(anchor.pathname + anchor.search + anchor.hash);
  closeMobileMenu(false);
}


function clearFieldErrors(event) {
  const input = event.target;
  if (!input.matches("input, textarea, select")) return;

  input.removeAttribute("aria-invalid");
  if (input.id) {
    const error = document.getElementById(`${input.id}-error`);
    if (error) error.textContent = "";
  }
  const formError = input.closest("form")?.querySelector(".form-error");
  if (formError) formError.textContent = "";
}


function handleSessionExpired() {
  saveSession(null);
  navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  showToast("Sesión expirada. Inicia sesión de nuevo.", "warning");
}
