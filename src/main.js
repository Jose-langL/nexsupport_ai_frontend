import { analiticaApi, apiRequest, articulosApi, asistenteApi, errorMessage, incidentesApi, saludApi } from "./api.js";

const app = document.querySelector("#app");
const storedSession = readSession();
const state = { session: storedSession, toastTimer: 0, assistantResult: null, assistantQuestion: "", reindexMessages: {}, mobileOpen: false, menuTrigger: null, online: navigator.onLine };
const h = (tag, attrs = {}, children = []) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};
const text = (value, fallback = "—") => value === undefined || value === null || value === "" ? fallback : String(value);
const dataOf = (body) => body?.data;
const listOf = (body) => Array.isArray(body?.data) ? body.data : [];
const fmtDate = (value) => value ? new Intl.DateTimeFormat("es-GT", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
const fmtNumber = (value, opts = {}) => value === null || value === undefined ? "Sin datos" : new Intl.NumberFormat("es-GT", opts).format(value);
const escapePath = (id) => encodeURIComponent(String(id));
const sessionUser = () => state.session?.usuario;
const isAdmin = () => sessionUser()?.rol === "ADMINISTRADOR";
const safeInternalRedirect = (value) => value?.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
const labelRole = (role) => role === "ADMINISTRADOR" ? "Administrador" : "Usuario";

const THEME_KEY = "nexsupport-theme";
const SVG_NS = "http://www.w3.org/2000/svg";
const SUN_PATH = "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41";
const MOON_PATH = "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z";
const currentTheme = () => document.documentElement.dataset.theme === "dark" ? "dark" : "light";
function themeIcon() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", currentTheme() === "dark" ? MOON_PATH : SUN_PATH);
  svg.append(path);
  return svg;
}
function themeButton(corner = false) {
  return h("button", { type: "button", class: `theme-toggle${corner ? " theme-toggle--corner" : ""}`, "data-action": "toggle-theme", "aria-label": "Cambiar tema", title: "Cambiar tema" }, themeIcon());
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* sin almacenamiento disponible */ }
  document.querySelectorAll(".theme-toggle").forEach((node) => node.replaceChildren(themeIcon()));
}
function loadStoredTheme() { try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch { return "light"; } }
applyTheme(loadStoredTheme());

function readSession() {
  try {
    const raw = sessionStorage.getItem("next-support-session");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveSession(session) {
  state.session = session;
  try { session ? sessionStorage.setItem("next-support-session", JSON.stringify(session)) : sessionStorage.removeItem("next-support-session"); } catch { /* session stays in memory */ }
}
function button(label, action, variant = "secondary", attrs = {}) {
  return h("button", { type: attrs.type ?? "button", class: `button button--${variant}`, "data-action": action, ...attrs }, label);
}
function link(label, href, className = "") {
  return h("a", { href, class: className, "data-link": "" }, label);
}
function pageHeader(title, description, actions = []) {
  return h("header", { class: "page-header" }, [
    h("div", {}, [h("h1", { text: title }), description ? h("p", { class: "page-description", text: description }) : null]),
    h("div", { class: "page-actions" }, actions),
  ]);
}
function badge(value, kind = "neutral") {
  const names = { ABIERTO: "Abierto", EN_PROGRESO: "En progreso", RESUELTO: "Resuelto", CERRADO: "Cerrado", RESPONDIDA: "Respondida", SIN_RESULTADOS: "Sin resultados", PENDIENTE: "Pendiente", ERROR: "Error", BAJA: "Baja", MEDIA: "Media", ALTA: "Alta", CRITICA: "Crítica" };
  const tone = kind !== "neutral" ? kind : ({ ABIERTO: "info", PENDIENTE: "info", EN_PROGRESO: "warning", SIN_RESULTADOS: "warning", RESUELTO: "success", RESPONDIDA: "success", CERRADO: "neutral", ERROR: "danger", BAJA: "neutral", MEDIA: "info", ALTA: "warning", CRITICA: "danger" }[value] ?? "neutral");
  return h("span", { class: `badge badge--${tone}` }, names[value] ?? text(value));
}
function card(title, body, extraClass = "") {
  return h("section", { class: `panel ${extraClass}` }, [title ? h("h2", { class: "panel-title", text: title }) : null, body]);
}
function notice(message, type = "info", action = null) {
  return h("div", { class: `notice notice--${type}`, role: type === "danger" ? "alert" : "status" }, [h("span", { text: message }), action]);
}
function emptyState(title, detail, action = null) {
  return h("div", { class: "state-card" }, [h("span", { class: "state-mark", "aria-hidden": "true", text: "—" }), h("h2", { text: title }), h("p", { text: detail }), action]);
}
function loadingState(label = "Cargando información") {
  return h("div", { class: "loading-state", role: "status", "aria-label": label }, [h("span", { class: "spinner", "aria-hidden": "true" }), h("span", { text: label })]);
}
function errorState(error, retry) {
  return h("div", { class: "state-card state-card--error", role: "alert" }, [h("span", { class: "state-mark", "aria-hidden": "true", text: "!" }), h("h2", { text: "No pudimos cargar la información" }), h("p", { text: errorMessage(error) }), h("p", { class: "error-code", text: `Código: ${error?.code ?? "ERROR_INTERNO"}` }), button("Reintentar", retry, "primary")]);
}
function field(label, name, options = {}) {
  const id = options.id ?? name;
  const descriptionIds = [options.hint ? `${id}-hint` : null, `${id}-error`].filter(Boolean).join(" ");
  const control = options.select
    ? h("select", { id, name, required: options.required, "aria-describedby": descriptionIds }, [h("option", { value: "", selected: !options.value, text: options.placeholder ?? "Selecciona…" }), ...options.select.map((item) => h("option", { value: item.value, selected: String(item.value) === String(options.value), text: item.label }))])
    : options.textarea
      ? h("textarea", { id, name, rows: options.rows ?? 4, required: options.required, maxlength: options.maxlength, placeholder: options.placeholder, "aria-describedby": descriptionIds }, options.value ?? "")
      : h("input", { id, name, type: options.type ?? "text", required: options.required, minlength: options.minlength, maxlength: options.maxlength, value: options.value, placeholder: options.placeholder, "aria-describedby": descriptionIds });
  return h("div", { class: "field" }, [h("label", { for: id, text: label }), control, options.hint ? h("small", { id: `${id}-hint`, class: "field-hint", text: options.hint }) : null, h("p", { class: "field-error", id: `${id}-error`, "aria-live": "polite" })]);
}
function dataTable(caption, headers, rows) {
  const table = h("table", { class: "data-table" });
  table.append(h("caption", { class: "sr-only", text: caption }));
  table.append(h("thead", {}, h("tr", {}, headers.map((item) => h("th", { scope: "col", text: item })))));
  table.append(h("tbody", {}, rows.map((row) => {
    [...row.children].forEach((cell, index) => cell.setAttribute("data-label", headers[index] ?? "Dato"));
    return row;
  })));
  return h("div", { class: "table-wrap" }, table);
}
function pagination(pagination, currentHref) {
  if (!pagination || pagination.totalPaginas <= 1) return h("p", { class: "pagination-summary", text: `${fmtNumber(pagination?.total ?? 0)} resultados` });
  const page = Number(pagination.page ?? 1);
  const params = new URLSearchParams(location.search);
  const target = (next) => { const copy = new URLSearchParams(params); copy.set("page", String(next)); return `${currentHref}?${copy}`; };
  return h("nav", { class: "pagination", "aria-label": "Paginación" }, [
    h("span", { text: `${fmtNumber(pagination.total)} resultados · Página ${page} de ${pagination.totalPaginas}` }),
    page > 1 ? link("Anterior", target(page - 1), "button button--secondary") : null,
    page < pagination.totalPaginas ? link("Siguiente", target(page + 1), "button button--secondary") : null,
  ]);
}
function getFilters(keys) {
  const params = new URLSearchParams(location.search);
  return Object.fromEntries(keys.map((key) => [key, params.get(key) ?? ""]));
}
function filterForm(keys, title = "Filtros") {
  const vals = getFilters(keys);
  const children = [];
  if (keys.includes("fechaInicio")) children.push(field("Desde", "fechaInicio", { type: "date", value: vals.fechaInicio }));
  if (keys.includes("fechaFin")) children.push(field("Hasta", "fechaFin", { type: "date", value: vals.fechaFin }));
  if (keys.includes("categoriaId")) children.push(field("Categoría", "categoriaId", { value: vals.categoriaId, select: [{ value: "1", label: "Conectividad (temporal)" }, { value: "2", label: "Software (temporal)" }, { value: "3", label: "Hardware (temporal)" }, { value: "4", label: "Aplicaciones (temporal)" }, { value: "5", label: "Accesos (temporal)" }], hint: "Catálogo temporal: el backend aún no expone categorías." }));
  if (keys.includes("prioridad")) children.push(field("Prioridad", "prioridad", { value: vals.prioridad, select: ["BAJA", "MEDIA", "ALTA", "CRITICA"].map((value) => ({ value, label: ({ CRITICA: "Crítica" }[value] ?? value[0] + value.slice(1).toLowerCase()) })) }));
  if (keys.includes("estado")) children.push(field("Estado", "estado", { value: vals.estado, select: ["ABIERTO", "EN_PROGRESO", "RESUELTO", "CERRADO"].map((value) => ({ value, label: ({ ABIERTO: "Abierto", EN_PROGRESO: "En progreso", RESUELTO: "Resuelto", CERRADO: "Cerrado" })[value] })) }));
  if (keys.includes("busqueda")) children.push(field("Buscar", "busqueda", { value: vals.busqueda, placeholder: "Título, problema o síntomas" }));
  if (keys.includes("soloElegibles")) children.push(h("label", { class: "checkbox-field" }, [h("input", { type: "checkbox", name: "soloElegibles", value: "true", checked: vals.soloElegibles === "true" }), h("span", { text: "Solo elegibles para RAG" })]));
  return h("form", { class: "filters panel", "data-action": "filters", "data-route": location.pathname }, [h("h2", { class: "sr-only", text: title }), h("div", { class: "filter-grid" }, children), h("div", { class: "filter-actions" }, [button("Aplicar filtros", "", "primary", { type: "submit" }), link("Limpiar", location.pathname, "button button--ghost")]), h("p", { class: "form-error", role: "alert" })]);
}
function showToast(message, kind = "success") {
  const host = document.querySelector("#toast-host");
  if (!host) return;
  window.clearTimeout(state.toastTimer);
  host.replaceChildren(h("div", { class: `toast toast--${kind}`, role: "status", "aria-live": "polite" }, [h("span", { text: message }), button("Cerrar", "dismiss-toast", "icon", { "aria-label": "Cerrar notificación" })]));
  state.toastTimer = window.setTimeout(() => host.replaceChildren(), 5000);
}

const navItems = [
  ["Dashboard", "/dashboard", "▦"], ["Incidentes", "/incidentes", "!"], ["Conocimiento", "/conocimiento", "▤"], ["Asistente", "/incidentes", "✦"], ["Analítica", "/analitica", "▥"],
];
function renderShell() {
  app.replaceChildren();
  const shell = h("div", { class: "app-shell" });
  const sidebar = h("aside", { class: "sidebar", id: "side-navigation", "aria-label": "Navegación principal" });
  const brand = h("a", { href: "/dashboard", class: "brand", "data-link": "" }, [h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }), h("span", {}, [h("strong", { text: "Next Support" }), h("small", { text: "Gestión de soporte" })])]);
  const nav = h("nav", { class: "side-nav" });
  for (const [label, href, icon] of navItems) nav.append(linkToNav(label, href, icon));
  const adminNav = h("div", { class: `admin-nav${isAdmin() ? "" : " is-hidden"}` }, [h("p", { class: "nav-caption", text: "Administración" }), link("Categorías", "/administracion/categorias", "nav-link"), link("Usuarios", "/administracion/usuarios", "nav-link"), link("Áreas", "/administracion/areas", "nav-link")]);
  sidebar.append(brand, nav, adminNav, h("div", { class: "sidebar-bottom" }, [h("span", { class: "service-dot" }), h("span", { text: "Conectado al espacio" })]));
  const topbar = h("header", { class: "topbar" }, [
    button("Menú", "toggle-menu", "icon menu-button", { "aria-expanded": "false", "aria-controls": "side-navigation" }),
    h("div", { class: "topbar-crumb", id: "topbar-crumb", text: "Espacio de trabajo" }),
    themeButton(),
    h("div", { class: "user-menu" }, [h("span", { class: "avatar", text: sessionUser()?.nombre?.split(" ").map((part) => part[0]).slice(0, 2).join("") ?? "NS" }), h("span", { class: "user-menu-name", text: sessionUser()?.nombre ?? "Invitado" }), link("Perfil", "/perfil", "user-link"), button("Salir", "logout", "ghost")]),
  ]);
  const banner = h("div", { id: "global-banner", class: "global-banner", hidden: state.online }, [h("span", { text: "Sin conexión con el servidor. Los datos pueden estar desactualizados." }), button("Reintentar", "check-connection", "button--secondary")]);
  const main = h("main", { id: "main-content", class: "main-content", tabindex: "-1" });
  shell.append(topbar, sidebar, h("div", { class: "workspace" }, [banner, main]));
  shell.append(h("div", { id: "toast-host", class: "toast-host" }));
  app.append(shell);
  updateNav(location.pathname);
}
function linkToNav(label, href, icon) {
  return h("a", { href, class: "nav-link", "data-link": "" }, [h("span", { class: "nav-icon", "aria-hidden": "true", text: icon }), h("span", { text: label })]);
}
function updateNav(path) {
  for (const item of document.querySelectorAll(".side-nav a, .admin-nav a")) {
    const active = item.getAttribute("href") === path || (path.startsWith("/incidentes/") && item.getAttribute("href") === "/incidentes") || (path.startsWith("/conocimiento") && item.getAttribute("href") === "/conocimiento");
    if (active) item.setAttribute("aria-current", "page"); else item.removeAttribute("aria-current");
  }
  const crumb = document.querySelector("#topbar-crumb");
  if (crumb) crumb.textContent = path === "/dashboard" ? "Espacio de trabajo / Dashboard" : `Espacio de trabajo / ${routeTitle(path)}`;
}
function routeTitle(path) {
  if (path.startsWith("/incidentes")) return "Incidentes";
  if (path.startsWith("/conocimiento")) return "Conocimiento";
  if (path.startsWith("/administracion")) return "Administración";
  return ({ "/analitica": "Analítica", "/perfil": "Perfil", "/403": "Acceso denegado", "/404": "Página no encontrada" })[path] ?? "Next Support";
}

function svgIcon(pathData) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "login-icon");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathData);
  svg.append(path);
  return svg;
}

function renderLogin() {
  document.title = "Iniciar sesión · Next Support";
  const userField = h("div", { class: "login-input" }, [
    svgIcon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0"),
    h("label", { for: "correo", class: "sr-only", text: "Correo electrónico" }),
    h("input", { id: "correo", name: "correo", type: "email", required: true, autocomplete: "username", placeholder: "Correo electrónico", "aria-describedby": "correo-error" }),
  ]);
  const passwordField = h("div", { class: "login-input login-input--password" }, [
    svgIcon("M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"),
    h("label", { for: "password", class: "sr-only", text: "Contraseña" }),
    h("input", { id: "password", name: "password", type: "password", required: true, minlength: 8, autocomplete: "current-password", placeholder: "Contraseña", "aria-describedby": "password-error" }),
    button("Mostrar", "toggle-password", "ghost", { class: "login-toggle", "aria-label": "Mostrar contraseña", "aria-pressed": "false" }),
  ]);
  const form = h("form", { class: "login-form", "data-action": "login", novalidate: true }, [
    h("div", { class: "login-logo" }, [h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }), h("strong", { text: "Next Support" })]),
    h("h1", { class: "login-title", text: "Iniciar sesión" }),
    h("p", { class: "login-sub", text: "Usa tu cuenta de soporte para continuar." }),
    userField,
    h("p", { class: "field-error", id: "correo-error", "aria-live": "polite" }),
    passwordField,
    h("p", { class: "field-error", id: "password-error", "aria-live": "polite" }),
    h("p", { class: "form-error", role: "alert", "data-login-error": "" }),
    h("button", { class: "login-submit", type: "submit", text: "Entrar" }),
    h("div", { class: "login-demo" }, [
      notice("El backend todavía no ofrece autenticación. La sesión demo solo permite recorrer la interfaz y no protege datos.", "warning"),
      field("Rol para la sesión demo", "demoRole", { select: [{ value: "USUARIO", label: "Usuario" }, { value: "ADMINISTRADOR", label: "Administrador" }], hint: "No uses una contraseña real en esta demostración." }),
      button("Entrar en modo demo", "demo-login", "secondary"),
    ]),
  ]);
  const layout = h("main", { class: "login-scene" }, h("section", { class: "login-card" }, [themeButton(true), h("section", { class: "login-panel" }, form)]));
  app.replaceChildren(layout);
}
function renderForbidden() {
  return emptyState("No tienes permiso para esta sección", "La pantalla requiere el rol Administrador.", h("div", { class: "state-actions" }, [link("Volver al dashboard", "/dashboard", "button button--primary"), button("Iniciar sesión con otra cuenta", "logout", "secondary")]));
}
function renderNotFound() {
  return emptyState("Esta página no existe", "Revisa el enlace o vuelve al inicio.", h("div", { class: "state-actions" }, [link("Ir al dashboard", "/dashboard", "button button--primary"), button("Volver atrás", "go-back")]));
}
function closeMobileMenu(returnFocus = true) {
  document.querySelector(".sidebar")?.classList.remove("is-open");
  document.querySelector(".drawer-overlay")?.remove();
  document.querySelector('[data-action="toggle-menu"]')?.setAttribute("aria-expanded", "false");
  state.mobileOpen = false;
  if (returnFocus) state.menuTrigger?.focus();
}
function renderProfile() {
  const user = sessionUser();
  return h("div", { class: "page" }, [pageHeader("Perfil", "Información de la sesión actual."), card("Tu cuenta", h("div", { class: "profile-card" }, [h("span", { class: "profile-avatar", text: user?.nombre?.split(" ").map((part) => part[0]).slice(0, 2).join("") ?? "NS" }), h("div", {}, [h("h2", { text: text(user?.nombre, "Sesión de demostración") }), h("p", { text: text(user?.correo, "Sin correo de cuenta") }), h("div", { class: "inline-badges" }, [badge(user?.rol ?? "USUARIO"), badge(state.session?.demo ? "Modo demo" : "Sesión activa", state.session?.demo ? "warning" : "success")]), h("p", { class: "field-hint", text: `Área: ${text(user?.area?.nombre ?? user?.area, "No disponible")}` })])])), state.session?.demo ? notice("Los datos de identidad son temporales. El backend aún no implementa GET /api/auth/me.", "warning") : null, button("Cerrar sesión", "logout", "secondary")]);
}

async function renderDashboard(main) {
  main.replaceChildren(h("div", { class: "page" }, [pageHeader("Dashboard", "Estado de incidentes y efectividad del asistente.", [button("Actualizar", "refresh-page", "secondary")]), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]), loadingState()]));
  try {
    const filters = getFilters(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]);
    const result = dataOf(await analiticaApi.dashboard(filters));
    const summary = result?.resumen ?? {};
    const page = h("div", { class: "page" }, [pageHeader("Dashboard", "Estado de incidentes y efectividad del asistente.", [button("Actualizar", "refresh-page", "secondary")]), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"])]);
    const activeFilters = Object.values(filters).some(Boolean);
    if (!result || !summary.total && !(result?.tendenciaSemanal?.length || result?.porCategoria?.length)) page.append(emptyState(activeFilters ? "No hay datos con estos filtros" : "Aún no hay datos para mostrar", activeFilters ? "Ajusta el rango de fechas o limpia los filtros." : "Cuando existan incidentes aparecerán aquí sus indicadores.", activeFilters ? link("Limpiar filtros", "/dashboard", "button button--secondary") : null));
    else {
      const kpis = [
        ["Total incidentes", summary.total, "incidentes"], ["Abiertos", summary.abiertos, "incidentes"],
        ["En progreso", summary.enProgreso, "incidentes"], ["Resueltos", summary.resueltos, "incidentes"],
        ["Cerrados", summary.cerrados, "incidentes"],
        ["Resolución", summary.porcentajeResolucion === undefined ? null : `${fmtNumber(summary.porcentajeResolucion)} %`, "porcentaje del backend"],
        ["Tiempo promedio", summary.promedioHoras === undefined ? null : `${fmtNumber(summary.promedioHoras)} h`, "horas del backend"],
      ];
      page.append(h("section", { class: "kpi-grid", "aria-label": "Indicadores" }, kpis.map(([label, value, hint]) => h("article", { class: "kpi-card" }, [h("span", { class: "kpi-label", text: label }), h("strong", { class: "kpi-value", text: value === null || value === undefined ? "Sin datos" : String(value) }), h("span", { class: "kpi-hint", text: hint })]))));
      const trend = result.tendenciaSemanal ?? [];
      const categories = result.porCategoria ?? [];
      const states = summary.porEstado ?? [];
      const ratings = result.calificaciones ?? {};
      const trendMax = Math.max(1, ...trend.map((item) => Number(item.total ?? 0)));
      const categoryMax = Math.max(1, ...categories.map((item) => Number(item.total ?? 0)));
      const ratingMax = Math.max(1, ...(ratings.histograma ?? []).map((item) => Number(item.total ?? 0)));
      const trendCard = trend.length
        ? card("Tendencia semanal", h("div", { class: "bar-list" }, trend.map((item) => barRow(item.semana, item.total, item.total, trendMax))))
        : card("Tendencia semanal", emptyState("Sin datos de tendencia", "El backend no devolvió semanas para este rango."));
      const categoryCard = categories.length
        ? card("Incidentes por categoría", h("div", { class: "bar-list" }, categories.map((item) => barRow(item.categoria, item.total, `${fmtNumber(item.total)} · ${item.porcentaje === undefined ? "sin porcentaje" : `${fmtNumber(item.porcentaje)} %`}`, categoryMax))))
        : card("Incidentes por categoría", emptyState("Sin datos por categoría", "No hay categorías para mostrar."));
      const stateCard = states.length
        ? card("Distribución por estado", h("div", { class: "data-list" }, states.map((item) => h("div", { class: "data-row" }, [badge(item.estado), h("strong", { text: fmtNumber(item.total) })]))))
        : card("Distribución por estado", emptyState("Sin estados", "El backend no devolvió distribución."));
      const ragCard = result.efectividadRag?.length
        ? card("Efectividad del asistente", h("div", { class: "data-list" }, result.efectividadRag.map((item) => h("div", { class: "data-row" }, [badge(item.estado), h("span", { text: `${fmtNumber(item.total)} consultas` }), h("strong", { text: item.porcentaje === undefined ? "Sin porcentaje" : `${fmtNumber(item.porcentaje)} %` })]))))
        : card("Efectividad del asistente", emptyState("Sin consultas RAG", "No hay consultas en este periodo."));
      const ratingCard = ratings.histograma?.length
        ? card("Calificaciones", h("div", {}, [h("p", { class: "rating-summary", text: `${ratings.promedio === undefined ? "Sin promedio" : fmtNumber(ratings.promedio)} · ${fmtNumber(ratings.total)} calificaciones` }), h("div", { class: "bar-list" }, ratings.histograma.map((item) => barRow(`${item.puntuacion} estrellas`, item.total, item.total, ratingMax)))]))
        : card("Calificaciones", emptyState("Sin calificaciones", "No hay evaluaciones para mostrar."));
      page.append(h("div", { class: "dashboard-grid" }, [trendCard, categoryCard, stateCard, ragCard, ratingCard]));
    }
    main.replaceChildren(page);
  } catch (error) { main.replaceChildren(h("div", { class: "page" }, [pageHeader("Dashboard", "Estado de incidentes y efectividad del asistente."), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]), errorState(error, () => renderDashboard(main))])); setConnectionFrom(error); }
}
function barRow(label, value, accessibleValue, scaleMax = value) {
  const max = Math.max(1, Number(scaleMax ?? 0));
  const shown = typeof accessibleValue === "number" ? fmtNumber(accessibleValue) : text(accessibleValue);
  return h("div", { class: "bar-row" }, [h("div", { class: "bar-label" }, [h("span", { text: text(label) }), h("strong", { text: shown })]), h("progress", { class: "bar-progress", max, value: Number(value ?? 0), "aria-label": `${label}: ${shown}` })]);
}

async function renderIncidentList(main) {
  const filters = getFilters(["fechaInicio", "fechaFin", "categoriaId", "prioridad", "estado"]);
  await renderCollection(main, {
    title: "Incidentes", description: "Registra problemas y sigue su resolución.", filters: ["fechaInicio", "fechaFin", "categoriaId", "prioridad", "estado"], actions: [link("Nuevo incidente", "/incidentes/nuevo", "button button--primary")], load: () => incidentesApi.listar({ ...filters, page: new URLSearchParams(location.search).get("page") ?? 1, limit: 20 }),
    content: (body) => {
      const items = listOf(body); const pg = body?.paginacion;
      if (!items.length) return emptyState(Object.values(filters).some(Boolean) ? "No hay resultados con estos filtros" : "Aún no hay incidentes", "Puedes cambiar los filtros o registrar un incidente.", Object.values(filters).some(Boolean) ? link("Limpiar filtros", "/incidentes", "button button--secondary") : link("Crear incidente", "/incidentes/nuevo", "button button--primary"));
      const rows = items.map((item) => h("tr", {}, [h("td", {}, link(`#${item.id}`, `/incidentes/${escapePath(item.id)}`, "table-link")), h("td", {}, link(text(item.titulo), `/incidentes/${escapePath(item.id)}`, "table-link")), h("td", { text: text(item.categoria?.nombre) }), h("td", {}, badge(item.prioridad)), h("td", {}, badge(item.estado)), h("td", { text: fmtDate(item.fechaCreacion) }), h("td", { text: item.usuario?.nombre ?? `#${text(item.usuarioId)}` })]));
      return h("div", {}, [dataTable("Incidentes", ["ID", "Título", "Categoría", "Prioridad", "Estado", "Creado", "Responsable"], rows), pagination(pg, "/incidentes")]);
    },
  });
}
async function renderCollection(main, config) {
  const loading = h("div", { class: "page" }, [pageHeader(config.title, config.description, config.actions), filterForm(config.filters), loadingState()]);
  main.replaceChildren(loading);
  try {
    const body = await config.load();
    main.replaceChildren(h("div", { class: "page" }, [pageHeader(config.title, config.description, config.actions), filterForm(config.filters), config.content(body)]));
    setConnection(true);
  } catch (error) {
    main.replaceChildren(h("div", { class: "page" }, [pageHeader(config.title, config.description, config.actions), filterForm(config.filters), errorState(error, () => renderCollection(main, config))])); setConnectionFrom(error);
  }
}

function renderIncidentForm(main) {
  const categories = [{ value: "1", label: "Conectividad (temporal)" }, { value: "2", label: "Software (temporal)" }, { value: "3", label: "Hardware (temporal)" }, { value: "4", label: "Aplicaciones (temporal)" }, { value: "5", label: "Accesos (temporal)" }];
  const users = [{ value: "2", label: "Luis Ramírez · Soporte (temporal)" }, { value: "1", label: "Ana Morales · TI (temporal)" }];
  const form = h("form", { class: "form-panel", "data-action": "create-incident", novalidate: true }, [field("Título", "titulo", { required: true, minlength: 5, maxlength: 200 }), field("Descripción", "descripcion", { textarea: true, required: true, minlength: 10, maxlength: 5000, rows: 6 }), h("div", { class: "form-grid" }, [field("Categoría", "categoriaId", { select: categories, required: true }), field("Prioridad", "prioridad", { select: ["BAJA", "MEDIA", "ALTA", "CRITICA"].map((value) => ({ value, label: value === "CRITICA" ? "Crítica" : value[0] + value.slice(1).toLowerCase() })), required: true })]), field("Usuario responsable", "usuarioId", { select: users, required: true, hint: "Catálogo temporal: confirma IDs con el backend." }), notice("El incidente se creará con estado Abierto. Los catálogos son temporales hasta que exista su API.", "warning"), h("p", { class: "form-error", role: "alert" }), h("div", { class: "form-actions" }, [link("Cancelar", "/incidentes", "button button--secondary"), h("button", { class: "button button--primary", type: "submit" }, "Crear incidente")])]);
  const description = form.querySelector("[name=descripcion]");
  const counter = h("small", { id: "descripcion-counter", class: "field-hint counter", "aria-live": "polite", text: "0 / 5000" });
  description.parentElement.append(counter);
  const describedBy = new Set((description.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
  describedBy.add(counter.id);
  description.setAttribute("aria-describedby", [...describedBy].join(" "));
  description.addEventListener("input", () => { counter.textContent = `${description.value.length} / 5000`; });
  main.replaceChildren(h("div", { class: "page page--narrow" }, [pageHeader("Nuevo incidente", "Describe el problema para que el equipo pueda investigarlo."), form]));
}

async function renderIncidentDetail(main, id) {
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando incidente")));
  try {
    const incident = dataOf(await incidentesApi.obtener(id));
    const activeTab = new URLSearchParams(location.search).get("tab") ?? "asistente";
    const header = pageHeader(`#${incident.id} · ${incident.titulo}`, `${text(incident.categoria?.nombre)} · Responsable: ${text(incident.usuario?.nombre ?? incident.usuarioId)}`, [badge(incident.prioridad), badge(incident.estado)]);
    const details = card("Descripción", h("div", {}, [h("p", { class: "description-text", text: incident.descripcion }), h("dl", { class: "metadata-grid" }, [meta("Creado", fmtDate(incident.fechaCreacion)), meta("Resuelto", fmtDate(incident.fechaResolucion)), meta("Área", text(incident.usuario?.area))])]));
    const tabs = h("nav", { class: "tabs", "aria-label": "Detalle del incidente" }, [link("Asistente IA", `/incidentes/${escapePath(id)}?tab=asistente`, activeTab === "asistente" ? "tab is-active" : "tab"), link("Historial", `/incidentes/${escapePath(id)}?tab=historial`, activeTab === "historial" ? "tab is-active" : "tab")]);
    const stateForm = h("form", { class: "state-change", "data-action": "change-incident-state", "data-id": id, "data-current-state": incident.estado, "data-has-consultas": Boolean(incident.consultas?.length) }, [h("label", { for: "new-state", text: "Cambiar estado" }), h("select", { name: "estado", id: "new-state" }, ["ABIERTO", "EN_PROGRESO", "RESUELTO", "CERRADO"].map((value) => h("option", { value, selected: incident.estado === value, text: ({ ABIERTO: "Abierto", EN_PROGRESO: "En progreso", RESUELTO: "Resuelto", CERRADO: "Cerrado" })[value] }))), h("button", { class: "button button--secondary", type: "submit" }, "Guardar estado")]);
    let tabContent;
    if (activeTab === "historial") {
      try { tabContent = await renderHistory(id); }
      catch (historyError) { tabContent = errorState(historyError, () => renderRoute()); }
    } else tabContent = assistantPanel(incident.id);
    main.replaceChildren(h("div", { class: "page" }, [h("div", { class: "back-line" }, link("← Volver a incidentes", "/incidentes")), header, h("div", { class: "detail-heading-actions" }, [stateForm]), details, tabs, tabContent]));
  } catch (error) {
    main.replaceChildren(h("div", { class: "page" }, [error.code === "INCIDENTE_NO_ENCONTRADO" ? emptyState("No encontramos este incidente", "Puede que se haya eliminado o que el enlace sea incorrecto.", link("Volver al listado", "/incidentes", "button button--primary")) : errorState(error, () => renderIncidentDetail(main, id))])); setConnectionFrom(error);
  }
}
function meta(label, value) { return h("div", {}, [h("dt", { text: label }), h("dd", { text: value })]); }
function assistantPanel(incidentId) {
  const form = h("form", { class: "assistant-form", "data-action": "ask-assistant", "data-id": incidentId, novalidate: true }, [h("div", {}, [h("label", { for: "assistant-description", text: "Describe el problema" }), h("textarea", { id: "assistant-description", name: "descripcion", maxlength: "2000", rows: "4", placeholder: "Incluye el mensaje de error, sistema afectado y qué has intentado…", required: true, "aria-describedby": "assistant-description-help assistant-description-error", text: state.assistantQuestion }), h("small", { id: "assistant-description-help", class: "field-hint", "data-counter": "", text: `${state.assistantQuestion.length} / 2000` }), h("p", { class: "field-error", id: "assistant-description-error", "aria-live": "polite" })]), h("button", { class: "button button--primary", type: "submit" }, "Consultar al asistente")]);
  form.querySelector("textarea").addEventListener("input", (event) => { form.querySelector("[data-counter]").textContent = `${event.target.value.length} / 2000`; state.assistantQuestion = event.target.value; });
  const resultNode = state.assistantResult ? renderAssistantResult(state.assistantResult) : emptyState("Pregunta al asistente", "La respuesta incluirá la solución sugerida y los artículos que la respaldan.");
  return h("div", { class: "assistant-layout" }, [card("Consultar al asistente", h("div", {}, [form, resultNode]))]);
}
function renderAssistantResult(result) {
  if (result.error) return h("div", { class: "assistant-result" }, [notice(`${errorMessage(result.error)} La consulta puede haber quedado registrada como error.`, "danger", button("Reintentar", "retry-assistant", "secondary"))]);
  if (result.estado === "SIN_RESULTADOS") return notice("No encontramos artículos suficientemente relevantes. Añade detalles del error o reformula la consulta.", "warning");
  if (result.estado !== "RESPONDIDA") return notice("La consulta está pendiente.", "info");
  const sources = Array.isArray(result.fuentes) ? [...result.fuentes].sort((a, b) => Number(b.similitud) - Number(a.similitud)) : [];
  const sourceCards = sources.map((source) => h("article", { class: "source-card" }, [
    h("div", {}, [h("h4", { text: source.titulo }), h("p", { text: `Similitud ${source.similitud !== null && source.similitud !== undefined && Number.isFinite(Number(source.similitud)) ? `${Math.round(Number(source.similitud) * 100)} %` : "Sin datos"}` })]),
    link("Ver artículo", `/conocimiento/${escapePath(source.articuloId)}`, "button button--ghost"),
  ]));
  const sourceSection = h("div", {}, [
    h("h3", { text: `Fuentes (${sources.length})` }),
    sources.length ? h("div", { class: "source-list" }, sourceCards) : h("p", { class: "field-hint", text: "El backend no devolvió fuentes." }),
  ]);
  return h("section", { class: "assistant-result", "aria-live": "polite" }, [
    h("div", { class: "result-heading" }, [h("div", {}, [h("span", { class: "eyebrow", text: `Consulta #${text(result.consultaId)}` }), h("h2", { text: "Solución sugerida" })]), badge(result.estado)]),
    h("p", { class: "solution-text", text: text(result.solucionSugerida, "El asistente no devolvió una solución.") }),
    result.pasos?.length ? h("div", {}, [h("h3", { text: "Pasos recomendados" }), h("ol", { class: "steps" }, result.pasos.map((step) => h("li", { text: step })))]) : null,
    sourceSection,
    result.respuestaId ? h("div", { class: "rating-cta" }, [h("p", { text: "¿Fue útil esta respuesta?" }), button("Calificar respuesta", "open-rating", "secondary", { "data-response-id": result.respuestaId })]) : null,
  ]);
}
async function renderHistory(id) {
  const body = await incidentesApi.asistencias(id);
  const items = listOf(body).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  if (!items.length) return emptyState("Este incidente no tiene consultas al asistente", "Haz una consulta para crear el primer registro.", link(`/incidentes/${escapePath(id)}?tab=asistente`, "Ir al asistente", "button button--primary"));
  return h("div", { class: "timeline" }, items.map((item) => {
    const responseId = item.respuesta?.respuestaId ?? item.respuesta?.id ?? item.respuestaId;
    const ratings = item.calificaciones ?? item.respuesta?.calificaciones ?? [];
    const ratingNodes = ratings.map((rating) => h("div", { class: "rating-history-row" }, [
      h("p", { class: "rating-line", text: `Calificación ${rating.puntuacion} de 5${rating.comentario ? ` · ${rating.comentario}` : ""} · ${fmtDate(rating.fecha)}` }),
      responseId ? button("Actualizar calificación", "open-rating", "ghost", { "data-response-id": responseId, "data-score": rating.puntuacion, "data-comment": rating.comentario ?? "" }) : null,
    ]));
    return h("article", { class: "timeline-item" }, [
      h("div", { class: "timeline-head" }, [h("div", {}, [h("strong", { text: `Consulta #${text(item.consultaId ?? item.id)}` }), h("time", { datetime: item.fecha, text: fmtDate(item.fecha) })]), badge(item.estado)]),
      h("p", { class: "question-text", text: text(item.pregunta) }),
      item.respuesta ? h("div", { class: "history-answer" }, [h("h3", { text: "Respuesta" }), h("p", { text: text(item.respuesta.texto ?? item.respuesta.solucionSugerida) }), item.respuesta.fuentes?.length ? h("p", { text: `Fuentes: ${item.respuesta.fuentes.map((source) => `${source.titulo} (${Math.round(Number(source.similitud) * 100)} %)`).join(" · ")}` }) : null, h("p", { class: "field-hint", text: `Respuesta #${text(responseId)}` })]) : h("p", { class: "field-hint", text: "Esta consulta no tiene una respuesta disponible." }),
      ...ratingNodes,
      !ratings.length && responseId ? button("Calificar respuesta", "open-rating", "secondary", { "data-response-id": responseId }) : null,
    ]);
  }));
}

function openRating(responseId, existing = {}) {
  const dialog = h("dialog", { class: "dialog", id: "rating-dialog", "aria-labelledby": "rating-title" });
  const stars = h("div", { class: "star-picker", role: "radiogroup", "aria-labelledby": "rating-label" }, [1, 2, 3, 4, 5].map((value) => h("button", {
    type: "button", role: "radio", "aria-checked": "false", "aria-label": `${value} estrellas`, "data-action": "select-rating", "data-value": value, text: "☆",
  })));
  const form = h("form", { method: "dialog", class: "rating-form", "data-action": "rate-response", "data-id": responseId }, [
    h("h2", { id: "rating-title", text: "¿Qué tan útil fue la respuesta?" }),
    h("div", { class: "field" }, [h("span", { id: "rating-label", text: "Selecciona de 1 a 5 estrellas" }), stars, h("input", { type: "hidden", name: "puntuacion", value: existing.score ?? "" })]),
    field("Comentario (opcional)", "comentario", { textarea: true, maxlength: 500, rows: 3, value: existing.comment ?? "" }),
    h("small", { class: "field-hint", "data-rating-counter": "", text: "0 / 500" }),
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [button("Cancelar", "close-dialog"), h("button", { class: "button button--primary", type: "submit" }, "Enviar calificación")]),
  ]);
  form.querySelector("textarea").addEventListener("input", (event) => { form.querySelector("[data-rating-counter]").textContent = `${event.target.value.length} / 500`; });
  dialog.append(form); document.body.append(dialog); dialog.showModal(); dialog.addEventListener("close", () => dialog.remove(), { once: true });
  if (existing.score) form.querySelector(`[data-value="${existing.score}"]`)?.click();
  if (state.session?.demo) {
    form.querySelector('[type="submit"]').disabled = true;
    form.insertBefore(notice("La calificación requiere una sesión real. El backend aún no ofrece autenticación.", "warning"), form.querySelector(".form-actions"));
  }
}

async function renderKnowledge(main) {
  const filters = getFilters(["busqueda", "soloElegibles"]);
  await renderCollection(main, {
    title: "Base de conocimiento", description: "Consulta soluciones documentadas y su estado de elegibilidad para el asistente.", filters: ["busqueda", "soloElegibles"],
    actions: [isAdmin() ? link("Nuevo artículo", "/conocimiento/nuevo", "button button--primary") : null, isAdmin() ? button("Reindexar todo", "reindex-all", "secondary") : null],
    load: () => articulosApi.listar({ ...filters, page: new URLSearchParams(location.search).get("page") ?? 1, limit: 20 }),
    content: (body) => {
      const items = listOf(body);
      if (!items.length) return emptyState(filters.busqueda ? `No se encontraron artículos para “${filters.busqueda}”` : "La base de conocimiento está vacía", "Prueba otra búsqueda o limpia los filtros.", filters.busqueda ? link("Limpiar búsqueda", "/conocimiento", "button button--secondary") : (isAdmin() ? link("Crear artículo", "/conocimiento/nuevo", "button button--primary") : null));
      const rows = items.map((item) => h("tr", {}, [h("td", {}, link(text(item.titulo), `/conocimiento/${escapePath(item.id)}`, "table-link")), h("td", {}, badge(item.activo ? "Activo" : "Inactivo", item.activo ? "success" : "neutral")), h("td", {}, badge(item.verificado ? "Verificado" : "Sin verificar", item.verificado ? "success" : "warning")), h("td", {}, badge(item.elegibleRag ? "Elegible" : "No elegible", item.elegibleRag ? "success" : "warning")), h("td", { text: fmtDate(item.fechaActualizacion ?? item.fechaCreacion) }), h("td", {}, link("Ver", `/conocimiento/${escapePath(item.id)}`, "button button--ghost"))]));
      return h("div", {}, [dataTable("Artículos de conocimiento", ["Título", "Activo", "Verificado", "Elegible RAG", "Actualizado", "Acción"], rows), pagination(body.paginacion, "/conocimiento")]);
    },
  });
}
function renderArticleForm(main, id = null) {
  const isEdit = Boolean(id);
  const render = (article = {}) => {
    const form = h("form", { class: "form-panel", "data-action": isEdit ? "update-article" : "create-article", "data-id": id ?? "", novalidate: true }, [field("Título", "titulo", { required: true, maxlength: 200, value: article.titulo }), field("Problema", "problema", { textarea: true, required: true, maxlength: 5000, value: article.problema }), field("Síntomas", "sintomas", { textarea: true, required: true, maxlength: 5000, value: article.sintomas }), field("Causa", "causa", { textarea: true, required: true, maxlength: 5000, value: article.causa }), field("Solución", "solucion", { textarea: true, required: true, maxlength: 5000, value: article.solucion }), h("div", { class: "switch-row" }, [switchField("Activo", "activo", article.activo ?? true), switchField("Verificado", "verificado", article.verificado ?? false)]), h("div", { class: "eligibility-hint", "data-eligibility": "" }), h("p", { class: "form-error", role: "alert" }), h("div", { class: "form-actions" }, [link("Cancelar", isEdit ? `/conocimiento/${escapePath(id)}` : "/conocimiento", "button button--secondary"), h("button", { class: "button button--primary", type: "submit" }, isEdit ? "Guardar cambios" : "Guardar artículo")])]);
    const updateHint = () => { const eligible = form.querySelector("[name=activo]").checked && form.querySelector("[name=verificado]").checked; form.querySelector("[data-eligibility]").replaceChildren(notice(eligible ? "Este artículo se usará como fuente del asistente." : "No se usará como fuente hasta estar activo y verificado.", eligible ? "success" : "warning")); };
    form.querySelectorAll("[name=activo], [name=verificado]").forEach((input) => input.addEventListener("change", updateHint)); updateHint();
    main.replaceChildren(h("div", { class: "page page--narrow" }, [pageHeader(isEdit ? "Editar artículo" : "Nuevo artículo", "Documenta el problema y una solución reproducible."), form]));
  };
  if (!isEdit) { render(); return; }
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando artículo")));
  articulosApi.obtener(id).then((body) => render(dataOf(body))).catch((error) => main.replaceChildren(h("div", { class: "page" }, [error.code === "ARTICULO_NO_ENCONTRADO" ? emptyState("No encontramos este artículo", "Vuelve a la base de conocimiento.", link("Volver", "/conocimiento", "button button--primary")) : errorState(error, () => renderArticleForm(main, id))])));
}
function switchField(label, name, checked) {
  return h("label", { class: "switch-field" }, [h("input", { type: "checkbox", role: "switch", name, checked }), h("span", { class: "switch-visual", "aria-hidden": "true" }), h("span", { text: label })]);
}
async function renderArticleDetail(main, id) {
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando artículo")));
  try {
    const item = dataOf(await articulosApi.obtener(id));
    const eligible = item.elegibleRag ?? (item.activo && item.verificado);
    const content = h("div", { class: "article-content" }, [card("Problema", h("p", { class: "description-text", text: text(item.problema) })), card("Síntomas", h("p", { class: "description-text", text: text(item.sintomas) })), card("Causa", h("p", { class: "description-text", text: text(item.causa) })), card("Solución", h("p", { class: "description-text", text: text(item.solucion) }))]);
    const actions = [isAdmin() ? link("Editar", `/conocimiento/${escapePath(id)}/editar`, "button button--secondary") : null, isAdmin() ? button("Reindexar", "reindex-article", "primary", { "data-id": id }) : null];
    const adminPanel = isAdmin() ? card("Estado y reindexación", h("div", {}, [h("div", { class: "switch-row" }, [switchField("Activo", "activo", item.activo), switchField("Verificado", "verificado", item.verificado)]), h("p", { class: "eligibility-hint", text: eligible ? "Este artículo puede aparecer como fuente RAG." : "Este artículo no se usará como fuente RAG." }), h("div", { "data-action-result": "" }, state.reindexMessages[id] ? notice(state.reindexMessages[id], "success") : null)])) : null;
    const hash = h("div", {}, [h("dt", { text: "Hash de contenido" }), h("dd", {}, [h("span", { class: "hash-value", text: text(item.contenidoHash) }), item.contenidoHash ? button("Copiar", "copy-hash", "ghost", { "data-hash": item.contenidoHash }) : null])]);
    const metadata = [meta("Autor", item.autor?.nombre ?? item.autorId), meta("Creado", fmtDate(item.fechaCreacion)), meta("Actualizado", fmtDate(item.fechaActualizacion)), hash];
    if (item.indexadoEn) metadata.push(meta("Indexado en", fmtDate(item.indexadoEn)));
    const metaCard = card("Detalles", h("dl", { class: "metadata-grid" }, metadata));
    main.replaceChildren(h("div", { class: "page" }, [h("div", { class: "back-line" }, link("← Volver a conocimiento", "/conocimiento")), pageHeader(text(item.titulo), "Artículo de la base de conocimiento.", [badge(item.activo ? "Activo" : "Inactivo", item.activo ? "success" : "neutral"), badge(item.verificado ? "Verificado" : "Sin verificar", item.verificado ? "success" : "warning"), badge(eligible ? "Elegible RAG" : "No elegible", eligible ? "success" : "warning"), ...actions]), !eligible ? notice("Este artículo no se usa en respuestas del asistente.", "warning") : null, content, metaCard, adminPanel]));
    if (isAdmin()) main.querySelectorAll("[name=activo], [name=verificado]").forEach((input) => input.addEventListener("change", async () => {
      if (input.name === "activo" && !input.checked && eligible && !window.confirm("Al desactivar este artículo dejará de usarse como fuente del asistente. ¿Continuar?")) { input.checked = true; return; }
      const formData = { activo: main.querySelector("[name=activo]").checked, verificado: main.querySelector("[name=verificado]").checked };
      try { await articulosApi.cambiarEstado(id, { [input.name]: formData[input.name] }); showToast("Estado del artículo actualizado."); renderArticleDetail(main, id); }
      catch (error) { input.checked = !input.checked; showToast(errorMessage(error), "error"); }
    }));
  } catch (error) { main.replaceChildren(h("div", { class: "page" }, [error.code === "ARTICULO_NO_ENCONTRADO" ? emptyState("No encontramos este artículo", "Vuelve a la base de conocimiento.", link("Volver", "/conocimiento", "button button--primary")) : errorState(error, () => renderArticleDetail(main, id))])); }
}

async function renderAnalytics(main) {
  const filters = getFilters(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]);
  const page = h("div", { class: "page" }, [pageHeader("Analítica", "Indicadores por periodo, categoría y uso del asistente."), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]), loadingState()]);
  main.replaceChildren(page);
  try {
    const [summaryBody, trendBody, categoryBody, ragBody, ratingBody] = await Promise.all([analiticaApi.resumen(filters), analiticaApi.tendencia(filters), analiticaApi.categorias(filters), analiticaApi.rag(filters), analiticaApi.calificaciones(filters)]);
    const summary = dataOf(summaryBody) ?? {};
    const trend = listOf(trendBody); const categories = listOf(categoryBody); const rag = listOf(ragBody); const ratings = dataOf(ratingBody) ?? {};
    const sections = [
      card("Resumen", h("div", { class: "kpi-grid kpi-grid--compact" }, [["Total", summary.total], ["Abiertos", summary.abiertos], ["En progreso", summary.enProgreso], ["Resueltos", summary.resueltos], ["Cerrados", summary.cerrados], ["Resolución", summary.porcentajeResolucion === undefined ? null : `${summary.porcentajeResolucion} %`], ["Promedio", summary.promedioHoras === undefined ? null : `${summary.promedioHoras} h`]].map(([label, value]) => h("article", { class: "kpi-card" }, [h("span", { class: "kpi-label", text: label }), h("strong", { class: "kpi-value", text: value === null || value === undefined ? "Sin datos" : String(value) })])))),
      card("Tendencia semanal", trend.length ? dataTable("Tendencia semanal", ["Semana", "Incidentes"], trend.map((item) => h("tr", {}, [h("td", { text: text(item.semana) }), h("td", { text: fmtNumber(item.total) })]))) : emptyState("Sin datos de tendencia", "No hay semanas para el periodo seleccionado.")),
      card("Por categoría", categories.length ? dataTable("Incidentes por categoría", ["Categoría", "Total", "Porcentaje"], categories.map((item) => h("tr", {}, [h("td", { text: text(item.categoria) }), h("td", { text: fmtNumber(item.total) }), h("td", { text: item.porcentaje === undefined ? "Sin datos" : `${fmtNumber(item.porcentaje)} %` })]))) : emptyState("Sin datos por categoría", "No hay categorías para mostrar.")),
      card("Asistente RAG", rag.length ? dataTable("Estados de consultas RAG", ["Estado", "Total", "Porcentaje"], rag.map((item) => h("tr", {}, [h("td", {}, badge(item.estado)), h("td", { text: fmtNumber(item.total) }), h("td", { text: item.porcentaje === undefined ? "Sin datos" : `${fmtNumber(item.porcentaje)} %` })]))) : emptyState("Sin consultas RAG", "No hay consultas para este periodo.")),
      card("Calificaciones", ratings.histograma?.length ? h("div", {}, [h("p", { class: "rating-summary", text: `Promedio: ${ratings.promedio === undefined ? "Sin datos" : fmtNumber(ratings.promedio)} · Total: ${fmtNumber(ratings.total)}` }), dataTable("Histograma de calificaciones", ["Puntuación", "Total"], ratings.histograma.map((item) => h("tr", {}, [h("td", { text: `${item.puntuacion} de 5` }), h("td", { text: fmtNumber(item.total) })])))]) : emptyState("Sin calificaciones", "No hay evaluaciones para mostrar.")),
    ];
    main.replaceChildren(h("div", { class: "page" }, [pageHeader("Analítica", "Indicadores por periodo, categoría y uso del asistente."), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]), ...sections]));
  } catch (error) {
    main.replaceChildren(h("div", { class: "page" }, [pageHeader("Analítica", "Indicadores por periodo, categoría y uso del asistente."), filterForm(["fechaInicio", "fechaFin", "categoriaId", "prioridad"]), errorState(error, () => renderAnalytics(main))])); setConnectionFrom(error);
  }
}

function renderAdmin(main, section) {
  const titles = { categorias: "Categorías", usuarios: "Usuarios", areas: "Áreas" };
  const shapes = {
    categorias: { headers: ["Nombre", "Descripción", "Incidentes"], fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]] },
    usuarios: { headers: ["Nombre", "Correo", "Rol", "Área", "Activo"], fields: [["Nombre", "nombre"], ["Correo", "correo"], ["Rol", "rol"], ["Área", "area"], ["Activo", "activo"]] },
    areas: { headers: ["Nombre", "Descripción", "Activo", "Usuarios"], fields: [["Nombre", "nombre"], ["Descripción", "descripcion"]] },
  };
  const tabs = h("nav", { class: "tabs", "aria-label": "Administración" }, Object.entries(titles).map(([key, title]) => link(title, `/administracion/${key}`, key === section ? "tab is-active" : "tab")));
  const config = shapes[section];
  const disabledForm = h("form", { class: "form-panel admin-placeholder", "aria-describedby": "admin-backend-block" }, [
    h("h2", { class: "panel-title", text: `Nuevo registro de ${titles[section].toLowerCase()}` }),
    h("div", { class: "form-grid" }, config.fields.map(([label, name]) => name === "rol"
      ? field(label, `admin-${name}`, { select: [{ value: "ADMINISTRADOR", label: "Administrador" }, { value: "USUARIO", label: "Usuario" }], hint: "Disponible cuando exista el endpoint de catálogo." })
      : name === "area"
        ? field(label, `admin-${name}`, { select: [{ value: "", label: "Área" }], hint: "Disponible cuando exista el endpoint de catálogo." })
        : name === "activo"
          ? h("label", { class: "checkbox-field" }, [h("input", { type: "checkbox", disabled: true }), h("span", { text: "Activo" })])
          : field(label, `admin-${name}`, { hint: "Disponible cuando exista el endpoint de catálogo." }))),
    button("Guardar", "", "primary", { disabled: true }),
  ]);
  disabledForm.querySelectorAll("input, textarea, select").forEach((input) => { input.disabled = true; });
  main.replaceChildren(h("div", { class: "page" }, [
    pageHeader(`Administración · ${titles[section]}`, "Gobierno de los catálogos de Next Support."),
    tabs,
    notice(`Función pendiente de backend: no existe GET/POST para ${section}. No se guardan cambios desde esta pantalla.`, "warning", null),
    h("div", { id: "admin-backend-block", class: "admin-layout" }, [
      h("section", {}, [h("h2", { class: "section-heading", text: titles[section] }), dataTable(titles[section], config.headers, []), emptyState("No hay datos disponibles", "Cuando el backend publique este catálogo, aparecerán aquí los registros.")]),
      disabledForm,
    ]),
  ]));
}

function matchRoute(path) {
  if (path === "/") return { path: state.session ? "/dashboard" : "/login" };
  if (path === "/login") return { name: "login" };
  if (path === "/403") return { name: "forbidden" };
  if (path === "/404") return { name: "not-found" };
  if (/^\/administracion\/(categorias|usuarios|areas)$/.test(path)) return { name: "admin", section: path.split("/")[2], admin: true };
  if (path === "/dashboard") return { name: "dashboard" };
  if (path === "/incidentes") return { name: "incident-list" };
  if (path === "/incidentes/nuevo") return { name: "incident-create" };
  let match = path.match(/^\/incidentes\/([^/]+)$/);
  if (match) return { name: "incident-detail", id: match[1], validId: /^[1-9]\d*$/.test(match[1]) };
  if (path === "/conocimiento") return { name: "knowledge-list" };
  if (path === "/conocimiento/nuevo") return { name: "article-create", admin: true };
  match = path.match(/^\/conocimiento\/([^/]+)\/editar$/);
  if (match) return { name: "article-edit", id: match[1], admin: true, validId: /^[1-9]\d*$/.test(match[1]) };
  match = path.match(/^\/conocimiento\/([^/]+)$/);
  if (match) return { name: "article-detail", id: match[1], validId: /^[1-9]\d*$/.test(match[1]) };
  if (path === "/analitica") return { name: "analytics" };
  if (path === "/perfil") return { name: "profile" };
  return { name: "not-found" };
}
function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState({}, "", path); else history.pushState({}, "", path);
  renderRoute();
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}
async function renderRoute() {
  const route = matchRoute(location.pathname);
  if (route.path) return navigate(route.path, { replace: true });
  if (route.name === "login") {
    if (state.session) return navigate(safeInternalRedirect(new URLSearchParams(location.search).get("redirect")), { replace: true });
    renderLogin(); return;
  }
  if (!state.session) { navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true }); return; }
  if (route.admin && !isAdmin()) { navigate("/403", { replace: true }); return; }
  if (route.name === "forbidden" || route.name === "not-found") {
    document.title = `${route.name === "forbidden" ? "Acceso denegado" : "Página no encontrada"} · Next Support`;
    if (state.session) {
      if (!document.querySelector("#main-content")) renderShell();
      document.querySelector("#main-content").replaceChildren(h("div", { class: "page" }, route.name === "forbidden" ? renderForbidden() : renderNotFound()));
    } else app.replaceChildren(h("div", { class: "public-system-page" }, route.name === "forbidden" ? renderForbidden() : renderNotFound()));
    return;
  }
  if (!document.querySelector("#main-content")) renderShell();
  const main = document.querySelector("#main-content");
  document.title = `${routeTitle(location.pathname)} · Next Support`;
  updateNav(location.pathname);
  main.focus({ preventScroll: true });
  switch (route.name) {
    case "dashboard": return renderDashboard(main);
    case "incident-list": return renderIncidentList(main);
    case "incident-create": return renderIncidentForm(main);
    case "incident-detail": return route.validId ? renderIncidentDetail(main, route.id) : main.replaceChildren(renderNotFound());
    case "knowledge-list": return renderKnowledge(main);
    case "article-create": return renderArticleForm(main);
    case "article-edit": return route.validId ? renderArticleForm(main, route.id) : main.replaceChildren(renderNotFound());
    case "article-detail": return route.validId ? renderArticleDetail(main, route.id) : main.replaceChildren(renderNotFound());
    case "analytics": return renderAnalytics(main);
    case "profile": return main.replaceChildren(h("div", { class: "page" }, renderProfile()));
    case "admin": return renderAdmin(main, route.section);
    default: return main.replaceChildren(h("div", { class: "page" }, renderNotFound()));
  }
}

function setConnection(online) {
  state.online = online;
  const banner = document.querySelector("#global-banner");
  if (banner) banner.hidden = online;
}
function setConnectionFrom(error) {
  if (error?.status === 0 || error?.code === "DB_NO_DISPONIBLE") setConnection(false);
}
async function checkConnection() {
  try { await saludApi.verificar(); setConnection(true); showToast("Conexión restablecida."); }
  catch (error) { setConnectionFrom(error); showToast(errorMessage(error), "error"); }
}
function formValues(form) {
  const values = Object.fromEntries(new FormData(form));
  for (const check of form.querySelectorAll('input[type="checkbox"]')) values[check.name] = check.checked ? (check.value || true) : false;
  return values;
}
function setFormError(form, message, fieldName = null) {
  if (fieldName) {
    const input = form.elements.namedItem(fieldName);
    if (input) { input.setAttribute("aria-invalid", "true"); input.focus(); const error = form.querySelector(`#${input.id}-error`); if (error) error.textContent = message; return; }
  }
  const output = form.querySelector(".form-error");
  if (output) output.textContent = message;
}
function validationError(form, values) {
  const rules = { titulo: [5, 200, "El título debe tener entre 5 y 200 caracteres."], descripcion: [10, 5000, "La descripción debe tener entre 10 y 5000 caracteres."], problema: [1, 5000, "Escribe el problema."], sintomas: [1, 5000, "Escribe los síntomas."], causa: [1, 5000, "Escribe la causa."], solucion: [1, 5000, "Escribe la solución."] };
  for (const [name, [min, max, message]] of Object.entries(rules)) if (name in values && (String(values[name]).trim().length < min || String(values[name]).length > max)) return { name, message };
  for (const name of ["categoriaId", "usuarioId", "prioridad"]) if (name in values && !values[name]) return { name, message: "Completa este campo." };
  return null;
}
function setBusy(form, busy, label = "Guardando…") {
  const submit = form.querySelector('[type="submit"]');
  if (!submit) return;
  if (busy) { submit.dataset.originalText = submit.textContent; submit.textContent = label; submit.disabled = true; submit.setAttribute("aria-busy", "true"); }
  else { submit.textContent = submit.dataset.originalText ?? submit.textContent; submit.disabled = false; submit.removeAttribute("aria-busy"); }
}
async function handleSubmit(event) {
  const form = event.target.closest("form[data-action]");
  if (!form) return;
  const action = form.dataset.action;
  if (["filters", "login", "create-incident", "change-incident-state", "ask-assistant", "rate-response", "create-article", "update-article"].includes(action)) event.preventDefault();
  else return;
  const values = formValues(form);
  if (action === "filters") {
    const keys = Object.keys(values).filter((key) => key !== "soloElegibles" || values[key]);
    if (values.fechaInicio && values.fechaFin && values.fechaInicio > values.fechaFin) return setFormError(form, "La fecha inicial debe ser anterior o igual a la fecha final.");
    const params = new URLSearchParams(); for (const key of keys) if (values[key]) params.set(key, values[key] === true ? "true" : values[key]);
    navigate(`${form.dataset.route}${params.size ? `?${params}` : ""}`); return;
  }
  if (action === "login") {
    const errorOutput = form.querySelector("[data-login-error]"); errorOutput.textContent = "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.correo ?? "").trim())) return setFormError(form, "Escribe un correo válido.", "correo");
    if (String(values.password ?? "").length < 8) return setFormError(form, "La contraseña debe tener al menos 8 caracteres.", "password");
    setBusy(form, true, "Verificando…");
    try {
      const body = dataOf(await apiRequest("/auth/login", { method: "POST", body: JSON.stringify({ correo: String(values.correo ?? "").trim().toLowerCase(), password: values.password }) }));
      saveSession({ usuario: body.usuario, token: body.token, demo: false });
      navigate(safeInternalRedirect(new URLSearchParams(location.search).get("redirect")), { replace: true });
    } catch (error) {
      errorOutput.textContent = error.code === "RUTA_NO_ENCONTRADA" ? "El backend aún no implementa el acceso. Puedes usar el modo de demostración." : error.status === 401 ? "Correo o contraseña incorrectos." : error.status === 403 ? "Tu cuenta no tiene acceso. Contacta a soporte." : errorMessage(error);
      setConnectionFrom(error);
    } finally { setBusy(form, false); }
    return;
  }
  if (action === "create-incident") {
    const invalid = validationError(form, values); if (invalid) return setFormError(form, invalid.message, invalid.name);
    setBusy(form, true, "Creando…");
    try {
      const body = dataOf(await incidentesApi.crear({ titulo: values.titulo.trim(), descripcion: values.descripcion.trim(), categoriaId: Number(values.categoriaId), prioridad: values.prioridad, usuarioId: Number(values.usuarioId) }));
      showToast(`Incidente #${body.id} creado.`); navigate(`/incidentes/${escapePath(body.id)}`);
    } catch (error) { setFormError(form, errorMessage(error), error.code === "CATEGORIA_INEXISTENTE" ? "categoriaId" : error.code === "USUARIO_INEXISTENTE" ? "usuarioId" : null); setConnectionFrom(error); }
    finally { setBusy(form, false); }
    return;
  }
  if (action === "change-incident-state") {
    if (["RESUELTO", "CERRADO"].includes(values.estado) && values.estado !== form.dataset.currentState && form.dataset.hasConsultas === "true" && !window.confirm("Este incidente tiene consultas al asistente. ¿Quieres cambiarlo a un estado final?")) return;
    setBusy(form, true, "Actualizando…");
    try { await incidentesApi.cambiarEstado(form.dataset.id, values.estado); showToast("Estado actualizado."); renderRoute(); }
    catch (error) { showToast(errorMessage(error), "error"); setConnectionFrom(error); }
    finally { setBusy(form, false); }
    return;
  }
  if (action === "ask-assistant") {
    if (!String(values.descripcion ?? "").trim()) return setFormError(form, "Escribe una descripción del problema.", "assistant-description");
    setBusy(form, true, "Buscando en la base…"); state.assistantQuestion = values.descripcion;
    const result = document.querySelector(".assistant-result"); result?.replaceChildren(loadingState("Consultando al asistente"));
    try { state.assistantResult = dataOf(await asistenteApi.consultar({ incidenteId: Number(form.dataset.id), descripcion: String(values.descripcion).trim() })); renderRoute(); }
    catch (error) { state.assistantResult = { error }; if (result) result.replaceWith(renderAssistantResult(state.assistantResult)); setConnectionFrom(error); }
    finally { setBusy(form, false); }
    return;
  }
  if (action === "rate-response") {
    const score = Number(values.puntuacion);
    if (!Number.isInteger(score) || score < 1 || score > 5) return setFormError(form, "Selecciona una calificación de 1 a 5.");
    setBusy(form, true, "Enviando…");
    try { await asistenteApi.calificar(form.dataset.id, { puntuacion: score, comentario: String(values.comentario ?? "").trim() || undefined }); form.closest("dialog").close(); showToast("Calificación guardada."); }
    catch (error) { setFormError(form, errorMessage(error)); setConnectionFrom(error); }
    finally { setBusy(form, false); }
    return;
  }
  if (action === "create-article" || action === "update-article") {
    const invalid = validationError(form, values); if (invalid) return setFormError(form, invalid.message, invalid.name);
    const body = { titulo: values.titulo.trim(), problema: values.problema.trim(), sintomas: values.sintomas.trim(), causa: values.causa.trim(), solucion: values.solucion.trim(), activo: Boolean(values.activo), verificado: Boolean(values.verificado) };
    setBusy(form, true, "Guardando…");
    try {
      const response = dataOf(await (action === "create-article" ? articulosApi.crear(body) : articulosApi.actualizar(form.dataset.id, body)));
      const item = response?.data ?? response;
      if (response?.reindexacion === "fallida" || response?.reindexacion?.estado === "fallida") showToast("Guardado. No se pudo indexar; reintenta más tarde.", "warning"); else showToast("Artículo guardado.");
      navigate(`/conocimiento/${escapePath(item.id)}`);
    } catch (error) { setFormError(form, errorMessage(error)); setConnectionFrom(error); }
    finally { setBusy(form, false); }
  }
}

async function handleAction(event) {
  const actionNode = event.target.closest("[data-action]");
  if (!actionNode || actionNode.matches("form")) return;
  const action = actionNode.dataset.action;
  if (action === "logout") { saveSession(null); state.assistantResult = null; navigate("/login", { replace: true }); }
  if (action === "demo-login") {
    const role = document.querySelector("[name=demoRole]")?.value ?? "USUARIO";
    const usuario = role === "ADMINISTRADOR" ? { id: 1, nombre: "Ana Morales", correo: "ana.morales@example.com", rol: role, activo: true, area: { id: 1, nombre: "TI" } } : { id: 2, nombre: "Luis Ramírez", correo: "luis.ramirez@example.com", rol: role, activo: true, area: { id: 2, nombre: "Soporte" } };
    saveSession({ usuario, demo: true }); navigate(safeInternalRedirect(new URLSearchParams(location.search).get("redirect")), { replace: true });
  }
  if (action === "dismiss-toast") document.querySelector("#toast-host")?.replaceChildren();
  if (action === "go-back") history.length > 1 ? history.back() : navigate("/dashboard");
  if (action === "refresh-page") renderRoute();
  if (action === "check-connection") checkConnection();
  if (action === "toggle-theme") applyTheme(currentTheme() === "dark" ? "light" : "dark");
  if (action === "toggle-password") {
    const input = document.querySelector('[name="password"]');
    if (input) { const visible = input.type === "password"; input.type = visible ? "text" : "password"; actionNode.textContent = visible ? "Ocultar" : "Mostrar"; actionNode.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña"); actionNode.setAttribute("aria-pressed", String(visible)); }
  }
  if (action === "toggle-menu") {
    state.mobileOpen = !state.mobileOpen;
    state.menuTrigger = actionNode;
    document.querySelector(".sidebar")?.classList.toggle("is-open", state.mobileOpen);
    actionNode.setAttribute("aria-expanded", String(state.mobileOpen));
    if (state.mobileOpen) {
      const overlay = h("button", { class: "drawer-overlay", type: "button", "aria-label": "Cerrar menú", "data-action": "close-menu" });
      document.querySelector(".workspace")?.prepend(overlay);
      document.querySelector(".sidebar .nav-link")?.focus();
    } else closeMobileMenu();
  }
  if (action === "close-menu") closeMobileMenu();
  if (action === "open-rating") openRating(actionNode.dataset.responseId, { score: actionNode.dataset.score ? Number(actionNode.dataset.score) : null, comment: actionNode.dataset.comment ?? "" });
  if (action === "close-dialog") actionNode.closest("dialog")?.close();
  if (action === "select-rating") {
    const form = actionNode.closest("form"); const value = Number(actionNode.dataset.value); form.elements.puntuacion.value = String(value);
    for (const star of form.querySelectorAll('[data-action="select-rating"]')) { const selected = Number(star.dataset.value) <= value; star.textContent = selected ? "★" : "☆"; star.setAttribute("aria-checked", String(Number(star.dataset.value) === value)); }
  }
  if (action === "retry-assistant") {
    const form = document.querySelector('[data-action="ask-assistant"]'); if (form) { form.elements.descripcion.value = state.assistantQuestion; form.requestSubmit(); }
  }
  if (action === "reindex-all" || action === "reindex-article") {
    actionNode.disabled = true;
    try {
      const result = dataOf(await articulosApi.reindexar(actionNode.dataset.id));
      const summary = `Reindexación ${result?.estado ?? "SOLICITADA"}. Indexados: ${result?.resultado?.indexados ?? "—"}; omitidos: ${result?.resultado?.omitidos ?? "—"}; fallidos: ${result?.resultado?.fallidos ?? "—"}.`;
      if (action === "reindex-article") {
        state.reindexMessages[actionNode.dataset.id] = summary;
        document.querySelector("[data-action-result]")?.replaceChildren(notice(summary, "success"));
      } else showToast(summary, "success");
    }
    catch (error) { showToast(errorMessage(error), "warning"); setConnectionFrom(error); }
    finally { actionNode.disabled = false; }
  }
  if (action === "copy-hash") {
    try { await navigator.clipboard.writeText(actionNode.dataset.hash); showToast("Hash copiado."); }
    catch { showToast("No se pudo copiar el hash desde este navegador.", "warning"); }
  }
}

document.addEventListener("click", (event) => {
  const anchor = event.target.closest("a[data-link]");
  if (anchor && anchor.origin === location.origin && !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) { event.preventDefault(); navigate(anchor.pathname + anchor.search + anchor.hash); closeMobileMenu(false); }
});
document.addEventListener("submit", handleSubmit);
document.addEventListener("click", handleAction);
document.addEventListener("input", (event) => {
  const input = event.target;
  if (!input.matches("input, textarea, select")) return;
  input.removeAttribute("aria-invalid");
  const error = input.id ? document.getElementById(`${input.id}-error`) : null;
  if (error) error.textContent = "";
  const formError = input.closest("form")?.querySelector(".form-error");
  if (formError) formError.textContent = "";
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.mobileOpen) closeMobileMenu();
  const stars = event.target.closest?.(".star-picker");
  if (stars && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    const buttons = [...stars.querySelectorAll("button")];
    const selected = Math.max(0, buttons.findIndex((item) => item.getAttribute("aria-checked") === "true"));
    const current = selected >= 0 ? selected : buttons.indexOf(event.target);
    const next = Math.min(buttons.length - 1, Math.max(0, current + (event.key === "ArrowRight" ? 1 : -1)));
    buttons[next]?.focus(); buttons[next]?.click(); event.preventDefault();
  }
  if (state.mobileOpen && event.key === "Tab") {
    const focusables = [...document.querySelectorAll(".sidebar a, .sidebar button")].filter((item) => item.offsetParent !== null);
    if (event.shiftKey && document.activeElement === focusables[0]) { focusables.at(-1)?.focus(); event.preventDefault(); }
    else if (!event.shiftKey && document.activeElement === focusables.at(-1)) { focusables[0]?.focus(); event.preventDefault(); }
  }
});
window.addEventListener("auth:expired", () => {
  saveSession(null);
  navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  showToast("Sesión expirada. Inicia sesión de nuevo.", "warning");
});
window.addEventListener("popstate", renderRoute);
window.addEventListener("online", () => setConnection(true));
window.addEventListener("offline", () => setConnection(false));

renderRoute();

