import { state } from "../core/state.js";
import { closeMobileMenu } from "../ui/shell.js";

export function handleKeydown(event) {
  if (event.key === "Escape" && state.mobileOpen) {
    closeMobileMenu();
  }

  moveAcrossStars(event);
  trapFocusInMenu(event);
}

function moveAcrossStars(event) {
  const picker = event.target.closest?.(".star-picker");
  if (!picker || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;

  const buttons = Array.from(picker.querySelectorAll("button"));
  let current = buttons.findIndex((button) => button.getAttribute("aria-checked") === "true");
  if (current < 0) current = 0;

  let next = current;
  if (event.key === "ArrowRight") next += 1;
  if (event.key === "ArrowLeft") next -= 1;
  next = Math.min(buttons.length - 1, Math.max(0, next));

  if (buttons[next]) {
    buttons[next].focus();
    buttons[next].click();
  }

  event.preventDefault();
}

function trapFocusInMenu(event) {
  if (!state.mobileOpen || event.key !== "Tab") return;

  const elements = document.querySelectorAll(".sidebar a, .sidebar button");
  const focusable = [];

  for (const element of elements) {
    if (element.offsetParent !== null) focusable.push(element);
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    last?.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === last) {
    first?.focus();
    event.preventDefault();
  }
}
