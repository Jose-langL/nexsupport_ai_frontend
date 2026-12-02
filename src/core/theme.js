import { h } from "./dom.js";

const THEME_KEY = "nexsupport-theme";
const SVG_NS = "http://www.w3.org/2000/svg";
const SUN_PATH = "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41";
const MOON_PATH = "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z";

export function currentTheme() {
  if (document.documentElement.dataset.theme === "dark") return "dark";
  return "light";
}

export function loadStoredTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark") return "dark";
    return "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}

  const buttons = document.querySelectorAll(".theme-toggle");
  for (const button of buttons) {
    button.replaceChildren(themeIcon());
  }
}

export function toggleTheme() {
  if (currentTheme() === "dark") {
    applyTheme("light");
  } else {
    applyTheme("dark");
  }
}

export function themeButton(corner = false) {
  let className = "theme-toggle";
  if (corner) className += " theme-toggle--corner";

  return h("button", {
    type: "button",
    class: className,
    "data-action": "toggle-theme",
    "aria-label": "Cambiar tema",
    title: "Cambiar tema",
  }, themeIcon());
}

function themeIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS(SVG_NS, "path");
  if (currentTheme() === "dark") {
    path.setAttribute("d", MOON_PATH);
  } else {
    path.setAttribute("d", SUN_PATH);
  }

  svg.append(path);
  return svg;
}
