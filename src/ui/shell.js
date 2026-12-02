
import { app, h, initials } from "../core/dom.js";
import { state } from "../core/state.js";
import { isAdmin, sessionUser } from "../core/session.js";
import { themeButton } from "../core/theme.js";
import { button, link } from "./base.js";

const NAV_ITEMS = [
  ["Dashboard", "/dashboard", "▦"],
  ["Incidentes", "/incidentes", "!"],
  ["Conocimiento", "/conocimiento", "▤"],
  ["Asistente", "/incidentes", "✦"],
  ["Analítica", "/analitica", "▥"],
];


export function renderShell() {
  app.replaceChildren();
  const shell = h("div", { class: "app-shell" });

  const sidebar = h("aside", { class: "sidebar", id: "side-navigation", "aria-label": "Navegación principal" });
  const brand = h("a", { href: "/dashboard", class: "brand", "data-link": "" }, [
    h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }),
    h("span", {}, [h("strong", { text: "Next Support" }), h("small", { text: "Gestión de soporte" })]),
  ]);
  const nav = h("nav", { class: "side-nav" });
  for (const [label, href, icon] of NAV_ITEMS) nav.append(navLink(label, href, icon));
  const adminNav = h("div", { class: `admin-nav${isAdmin() ? "" : " is-hidden"}` }, [
    h("p", { class: "nav-caption", text: "Administración" }),
    link("Categorías", "/administracion/categorias", "nav-link"),
    link("Usuarios", "/administracion/usuarios", "nav-link"),
    link("Áreas", "/administracion/areas", "nav-link"),
  ]);
  sidebar.append(brand, nav, adminNav, h("div", { class: "sidebar-bottom" }, [h("span", { class: "service-dot" }), h("span", { text: "Conectado al espacio" })]));

  const topbar = h("header", { class: "topbar" }, [
    button("Menú", "toggle-menu", "icon menu-button", { "aria-expanded": "false", "aria-controls": "side-navigation" }),
    h("div", { class: "topbar-crumb", id: "topbar-crumb", text: "Espacio de trabajo" }),
    themeButton(),
    h("div", { class: "user-menu" }, [
      h("span", { class: "avatar", text: initials(sessionUser()?.nombre) }),
      h("span", { class: "user-menu-name", text: sessionUser()?.nombre ?? "Invitado" }),
      link("Perfil", "/perfil", "user-link"),
      button("Salir", "logout", "ghost"),
    ]),
  ]);

  const banner = h("div", { id: "global-banner", class: "global-banner", hidden: state.online }, [
    h("span", { text: "Sin conexión con el servidor. Los datos pueden estar desactualizados." }),
    button("Reintentar", "check-connection", "button--secondary"),
  ]);
  const main = h("main", { id: "main-content", class: "main-content", tabindex: "-1" });

  shell.append(topbar, sidebar, h("div", { class: "workspace" }, [banner, main]));
  shell.append(h("div", { id: "toast-host", class: "toast-host" }));
  app.append(shell);
  updateNav(location.pathname);
}

function navLink(label, href, icon) {
  return h("a", { href, class: "nav-link", "data-link": "" }, [
    h("span", { class: "nav-icon", "aria-hidden": "true", text: icon }),
    h("span", { text: label }),
  ]);
}


export function updateNav(path) {
  for (const item of document.querySelectorAll(".side-nav a, .admin-nav a")) {
    const target = item.getAttribute("href");
    const active = target === path
      || (path.startsWith("/incidentes/") && target === "/incidentes")
      || (path.startsWith("/conocimiento") && target === "/conocimiento");
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  const crumb = document.querySelector("#topbar-crumb");
  if (crumb) crumb.textContent = path === "/dashboard" ? "Espacio de trabajo / Dashboard" : `Espacio de trabajo / ${routeTitle(path)}`;
}


export function routeTitle(path) {
  if (path.startsWith("/incidentes")) return "Incidentes";
  if (path.startsWith("/conocimiento")) return "Conocimiento";
  if (path.startsWith("/administracion")) return "Administración";
  return ({ "/analitica": "Analítica", "/perfil": "Perfil", "/403": "Acceso denegado", "/404": "Página no encontrada" })[path] ?? "Next Support";
}


export function closeMobileMenu(returnFocus = true) {
  document.querySelector(".sidebar")?.classList.remove("is-open");
  document.querySelector(".drawer-overlay")?.remove();
  document.querySelector('[data-action="toggle-menu"]')?.setAttribute("aria-expanded", "false");
  state.mobileOpen = false;
  if (returnFocus) state.menuTrigger?.focus();
}
