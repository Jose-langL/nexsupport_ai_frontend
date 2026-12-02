import { h } from "./core/dom.js";
import { state } from "./core/state.js";
import { isAdmin } from "./core/session.js";
import { navigate, redirectTarget, ROUTE_EVENT } from "./core/navigation.js";
import { renderShell, routeTitle, updateNav } from "./ui/shell.js";
import { renderLogin } from "./features/auth/login.js";
import { renderForbidden, renderNotFound } from "./features/errors.js";
import { renderProfile } from "./features/profile/profile.js";
import { renderDashboard } from "./features/dashboard/dashboard.js";
import { renderIncidentList } from "./features/incidents/list.js";
import { renderIncidentForm } from "./features/incidents/form.js";
import { renderIncidentDetail } from "./features/incidents/detail.js";
import { renderKnowledge } from "./features/knowledge/list.js";
import { renderArticleForm } from "./features/knowledge/form.js";
import { renderArticleDetail } from "./features/knowledge/detail.js";
import { renderAnalytics } from "./features/analytics/analytics.js";
import { renderAdmin } from "./features/admin/admin.js";

function isValidId(value) {
  return /^[1-9]\d*$/.test(value);
}

export function matchRoute(path) {
  if (path === "/") {
    if (state.session) return { path: "/dashboard" };
    return { path: "/login" };
  }

  if (path === "/login") return { name: "login" };
  if (path === "/403") return { name: "forbidden" };
  if (path === "/404") return { name: "not-found" };
  if (path === "/dashboard") return { name: "dashboard" };
  if (path === "/analitica") return { name: "analytics" };
  if (path === "/perfil") return { name: "profile" };

  const adminMatch = path.match(/^\/administracion\/(categorias|usuarios|areas)$/);
  if (adminMatch) {
    return { name: "admin", section: adminMatch[1], admin: true };
  }

  if (path === "/incidentes") return { name: "incident-list" };
  if (path === "/incidentes/nuevo") return { name: "incident-create" };

  const incidentMatch = path.match(/^\/incidentes\/([^/]+)$/);
  if (incidentMatch) {
    const id = incidentMatch[1];
    return { name: "incident-detail", id, validId: isValidId(id) };
  }

  if (path === "/conocimiento") return { name: "knowledge-list" };
  if (path === "/conocimiento/nuevo") return { name: "article-create", admin: true };

  const articleEditMatch = path.match(/^\/conocimiento\/([^/]+)\/editar$/);
  if (articleEditMatch) {
    const id = articleEditMatch[1];
    return { name: "article-edit", id, admin: true, validId: isValidId(id) };
  }

  const articleMatch = path.match(/^\/conocimiento\/([^/]+)$/);
  if (articleMatch) {
    const id = articleMatch[1];
    return { name: "article-detail", id, validId: isValidId(id) };
  }

  return { name: "not-found" };
}

export async function renderRoute() {
  const route = matchRoute(location.pathname);

  if (route.path) {
    navigate(route.path, { replace: true });
    return;
  }

  if (route.name === "login") {
    if (state.session) {
      navigate(redirectTarget(), { replace: true });
      return;
    }
    renderLogin();
    return;
  }

  if (!state.session) {
    const currentPath = location.pathname + location.search;
    navigate(`/login?redirect=${encodeURIComponent(currentPath)}`, { replace: true });
    return;
  }

  if (route.admin && !isAdmin()) {
    navigate("/403", { replace: true });
    return;
  }

  if (route.name === "forbidden" || route.name === "not-found") {
    renderErrorPage(route.name);
    return;
  }

  const main = ensureShell();
  document.title = `${routeTitle(location.pathname)} · Next Support`;
  updateNav(location.pathname);
  main.focus({ preventScroll: true });
  renderPage(route, main);
}

function ensureShell() {
  let main = document.querySelector("#main-content");
  if (!main) {
    renderShell();
    main = document.querySelector("#main-content");
  }
  return main;
}

function renderErrorPage(name) {
  const main = ensureShell();
  const isForbidden = name === "forbidden";
  const title = isForbidden ? "Acceso denegado" : "Página no encontrada";
  const content = isForbidden ? renderForbidden() : renderNotFound();

  document.title = `${title} · Next Support`;
  main.replaceChildren(h("div", { class: "page" }, content));
}

function renderPage(route, main) {
  switch (route.name) {
    case "dashboard":
      renderDashboard(main);
      break;
    case "incident-list":
      renderIncidentList(main);
      break;
    case "incident-create":
      renderIncidentForm(main);
      break;
    case "incident-detail":
      if (route.validId) {
        renderIncidentDetail(main, route.id);
      } else {
        main.replaceChildren(renderNotFound());
      }
      break;
    case "knowledge-list":
      renderKnowledge(main);
      break;
    case "article-create":
      renderArticleForm(main);
      break;
    case "article-edit":
      if (route.validId) {
        renderArticleForm(main, route.id);
      } else {
        main.replaceChildren(renderNotFound());
      }
      break;
    case "article-detail":
      if (route.validId) {
        renderArticleDetail(main, route.id);
      } else {
        main.replaceChildren(renderNotFound());
      }
      break;
    case "analytics":
      renderAnalytics(main);
      break;
    case "profile":
      main.replaceChildren(h("div", { class: "page" }, renderProfile()));
      break;
    case "admin":
      renderAdmin(main, route.section);
      break;
    default:
      main.replaceChildren(h("div", { class: "page" }, renderNotFound()));
      break;
  }
}

export function startRouter() {
  window.addEventListener("popstate", renderRoute);
  window.addEventListener(ROUTE_EVENT, renderRoute);
  renderRoute();
}
