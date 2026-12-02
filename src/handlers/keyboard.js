
import { state } from "../core/state.js";
import { closeMobileMenu } from "../ui/shell.js";

export function handleKeydown(event) {
  if (event.key === "Escape" && state.mobileOpen) closeMobileMenu();
  moveAcrossStars(event);
  trapFocusInMenu(event);
}


function moveAcrossStars(event) {
  const picker = event.target.closest?.(".star-picker");
  if (!picker || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;

  const buttons = [...picker.querySelectorAll("button")];
  const selected = Math.max(0, buttons.findIndex((item) => item.getAttribute("aria-checked") === "true"));
  const current = selected >= 0 ? selected : buttons.indexOf(event.target);
  const next = Math.min(buttons.length - 1, Math.max(0, current + (event.key === "ArrowRight" ? 1 : -1)));
  buttons[next]?.focus();
  buttons[next]?.click();
  event.preventDefault();
}


function trapFocusInMenu(event) {
  if (!state.mobileOpen || event.key !== "Tab") return;
  const focusables = [...document.querySelectorAll(".sidebar a, .sidebar button")].filter((item) => item.offsetParent !== null);
  if (event.shiftKey && document.activeElement === focusables[0]) {
    focusables.at(-1)?.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === focusables.at(-1)) {
    focusables[0]?.focus();
    event.preventDefault();
  }
}
