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
  const sidebar = createSidebar();
  const topbar = createTopbar();
  const banner = createConnectionBanner();
  const main = h("main", {
    id: "main-content",
    class: "main-content",
    tabindex: "-1",
  });
  const workspace = h("div", { class: "workspace" }, [banner, main]);
  const toastHost = h("div", { id: "toast-host", class: "toast-host" });

  shell.append(topbar, sidebar, workspace, toastHost);
  app.append(shell);
  updateNav(location.pathname);
}

function createSidebar() {
  const sidebar = h("aside", {
    class: "sidebar",
    id: "side-navigation",
    "aria-label": "Navegación principal",
  });
  const brand = h("a", { href: "/dashboard", class: "brand", "data-link": "" }, [
    h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }),
    h("span", {}, [
      h("strong", { text: "Next Support" }),
      h("small", { text: "Gestión de soporte" }),
    ]),
  ]);
  const nav = h("nav", { class: "side-nav" });

  for (const [label, href, icon] of NAV_ITEMS) {
    nav.append(createNavLink(label, href, icon));
  }

  const adminNav = createAdminNav();
  const serviceStatus = h("div", { class: "sidebar-bottom" }, [
    h("span", { class: "service-dot" }),
    h("span", { text: "Conectado al espacio" }),
  ]);

  sidebar.append(brand, nav, adminNav, serviceStatus);
  return sidebar;
}

function createAdminNav() {
  const className = isAdmin() ? "admin-nav" : "admin-nav is-hidden";
  return h("div", { class: className }, [
    h("p", { class: "nav-caption", text: "Administración" }),
    link("Categorías", "/administracion/categorias", "nav-link"),
    link("Usuarios", "/administracion/usuarios", "nav-link"),
    link("Áreas", "/administracion/areas", "nav-link"),
  ]);
}

function createNavLink(label, href, icon) {
  return h("a", { href, class: "nav-link", "data-link": "" }, [
    h("span", { class: "nav-icon", "aria-hidden": "true", text: icon }),
    h("span", { text: label }),
  ]);
}

function createTopbar() {
  const user = sessionUser();
  const menuButton = button("Menú", "toggle-menu", "icon menu-button", {
    "aria-expanded": "false",
    "aria-controls": "side-navigation",
  });

  return h("header", { class: "topbar" }, [
    menuButton,
    h("div", { class: "topbar-crumb", id: "topbar-crumb", text: "Espacio de trabajo" }),
    themeButton(),
    h("div", { class: "user-menu" }, [
      h("span", { class: "avatar", text: initials(user?.nombre) }),
      h("span", { class: "user-menu-name", text: user?.nombre ?? "Invitado" }),
      link("Perfil", "/perfil", "user-link"),
      button("Salir", "logout", "ghost"),
    ]),
  ]);
}

function createConnectionBanner() {
  return h("div", {
    id: "global-banner",
    class: "global-banner",
    hidden: state.online,
  }, [
    h("span", { text: "Sin conexión con el servidor. Los datos pueden estar desactualizados." }),
    button("Reintentar", "check-connection", "button--secondary"),
  ]);
}

export function updateNav(path) {
  const links = document.querySelectorAll(".side-nav a, .admin-nav a");

  for (const item of links) {
    const target = item.getAttribute("href");
    const isIncidentPage = path.startsWith("/incidentes/") && target === "/incidentes";
    const isKnowledgePage = path.startsWith("/conocimiento") && target === "/conocimiento";
    const isCurrentPage = target === path || isIncidentPage || isKnowledgePage;

    if (isCurrentPage) {
      item.setAttribute("aria-current", "page");
    } else {
      item.removeAttribute("aria-current");
    }
  }

  const breadcrumb = document.querySelector("#topbar-crumb");
  if (!breadcrumb) return;

  if (path === "/dashboard") {
    breadcrumb.textContent = "Espacio de trabajo / Dashboard";
  } else {
    breadcrumb.textContent = `Espacio de trabajo / ${routeTitle(path)}`;
  }
}

export function routeTitle(path) {
  if (path.startsWith("/incidentes")) return "Incidentes";
  if (path.startsWith("/conocimiento")) return "Conocimiento";
  if (path.startsWith("/administracion")) return "Administración";

  const titles = {
    "/analitica": "Analítica",
    "/perfil": "Perfil",
    "/403": "Acceso denegado",
    "/404": "Página no encontrada",
  };

  return titles[path] || "Next Support";
}

export function closeMobileMenu(returnFocus = true) {
  document.querySelector(".sidebar")?.classList.remove("is-open");
  document.querySelector(".drawer-overlay")?.remove();
  document.querySelector('[data-action="toggle-menu"]')?.setAttribute("aria-expanded", "false");
  state.mobileOpen = false;

  if (returnFocus && state.menuTrigger) state.menuTrigger.focus();
}
