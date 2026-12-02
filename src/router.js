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


const isValidId = (value) => /^[1-9]\d*$/.test(value);


export function matchRoute(path) {
  if (path === "/") return { path: state.session ? "/dashboard" : "/login" };
  if (path === "/login") return { name: "login" };
  if (path === "/403") return { name: "forbidden" };
  if (path === "/404") return { name: "not-found" };
  if (path === "/dashboard") return { name: "dashboard" };
  if (path === "/analitica") return { name: "analytics" };
  if (path === "/perfil") return { name: "profile" };

  const admin = path.match(/^\/administracion\/(categorias|usuarios|areas)$/);
  if (admin) return { name: "admin", section: admin[1], admin: true };

  if (path === "/incidentes") return { name: "incident-list" };
  if (path === "/incidentes/nuevo") return { name: "incident-create" };
  const incident = path.match(/^\/incidentes\/([^/]+)$/);
  if (incident) return { name: "incident-detail", id: incident[1], validId: isValidId(incident[1]) };

  if (path === "/conocimiento") return { name: "knowledge-list" };
  if (path === "/conocimiento/nuevo") return { name: "article-create", admin: true };
  const articleEdit = path.match(/^\/conocimiento\/([^/]+)\/editar$/);
  if (articleEdit) return { name: "article-edit", id: articleEdit[1], admin: true, validId: isValidId(articleEdit[1]) };
  const article = path.match(/^\/conocimiento\/([^/]+)$/);
  if (article) return { name: "article-detail", id: article[1], validId: isValidId(article[1]) };

  return { name: "not-found" };
}


export async function renderRoute() {
  const route = matchRoute(location.pathname);
  if (route.path) return navigate(route.path, { replace: true });

  if (route.name === "login") {
    if (state.session) return navigate(redirectTarget(), { replace: true });
    return renderLogin();
  }

  if (!state.session) {
    return navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  }
  if (route.admin && !isAdmin()) return navigate("/403", { replace: true });
  if (route.name === "forbidden" || route.name === "not-found") return renderErrorPage(route.name);

  const main = ensureShell();
  document.title = `${routeTitle(location.pathname)} · Next Support`;
  updateNav(location.pathname);
  main.focus({ preventScroll: true });
  return renderPage(route, main);
}


function ensureShell() {
  if (!document.querySelector("#main-content")) renderShell();
  return document.querySelector("#main-content");
}

function renderErrorPage(name) {
  const main = ensureShell();
  document.title = `${name === "forbidden" ? "Acceso denegado" : "Página no encontrada"} · Next Support`;
  main.replaceChildren(h("div", { class: "page" }, name === "forbidden" ? renderForbidden() : renderNotFound()));
}


function renderPage(route, main) {
  switch (route.name) {
    case "dashboard": return renderDashboard(main);
    case "incident-list": return renderIncidentList(main);
    case "incident-create": return renderIncidentForm(main);
    case "incident-detail":
      return route.validId ? renderIncidentDetail(main, route.id) : main.replaceChildren(renderNotFound());
    case "knowledge-list": return renderKnowledge(main);
    case "article-create": return renderArticleForm(main);
    case "article-edit":
      return route.validId ? renderArticleForm(main, route.id) : main.replaceChildren(renderNotFound());
    case "article-detail":
      return route.validId ? renderArticleDetail(main, route.id) : main.replaceChildren(renderNotFound());
    case "analytics": return renderAnalytics(main);
    case "profile": return main.replaceChildren(h("div", { class: "page" }, renderProfile()));
    case "admin": return renderAdmin(main, route.section);
    default: return main.replaceChildren(h("div", { class: "page" }, renderNotFound()));
  }
}


export function startRouter() {
  window.addEventListener("popstate", renderRoute);
  window.addEventListener(ROUTE_EVENT, renderRoute);
  renderRoute();
}
