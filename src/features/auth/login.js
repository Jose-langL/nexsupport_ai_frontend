import { app, dataOf, h } from "../../core/dom.js";
import { themeButton } from "../../core/theme.js";
import { button } from "../../ui/base.js";
import { authApi } from "../../api/auth.js";

const ICON_USER = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0";
const ICON_LOCK = "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z";
const ICON_MAIL = "M3 5h18v14H3zM3 6l9 7 9-7";

export function renderLogin() {
  document.title = "Acceso · Next Support";

  const loginForm = createLoginForm();
  const registerForm = createRegisterForm();
  const panel = h("section", { class: "auth-card", "aria-label": "Acceso a Next Support" }, [
    h("div", { class: "auth-brand" }, [
      h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }),
      h("span", {}, [h("strong", { text: "Next Support" }), h("small", { text: "Centro de soporte" })]),
    ]),
    h("div", { class: "auth-tabs", role: "tablist", "aria-label": "Acceso" }, [
      modeTab("login", "Iniciar sesión", true),
      modeTab("register", "Crear usuario", false),
    ]),
    h("section", { class: "auth-panel", id: "login-panel", role: "tabpanel", "aria-labelledby": "login-tab" }, loginForm),
    h("section", { class: "auth-panel", id: "register-panel", role: "tabpanel", "aria-labelledby": "register-tab", hidden: true }, registerForm),
    h("p", { class: "auth-footnote", text: "Acceso seguro conectado al servicio de Next Support." }),
  ]);

  const story = h("aside", { class: "auth-story" }, [
    h("div", { class: "auth-story-orb auth-story-orb--one", "aria-hidden": "true" }),
    h("div", { class: "auth-story-orb auth-story-orb--two", "aria-hidden": "true" }),
    h("div", { class: "auth-story-content" }, [
      h("span", { class: "auth-eyebrow", text: "NEXT SUPPORT · MESA DE AYUDA" }),
      h("h1", { text: "Tu equipo, conectado." }),
      h("p", { text: "Gestiona incidentes, encuentra soluciones y mantén el soporte en movimiento desde un solo lugar." }),
      h("div", { class: "auth-story-points" }, [
        storyPoint("01", "Incidentes", "Seguimiento claro de cada solicitud."),
        storyPoint("02", "Conocimiento", "Soluciones listas cuando las necesitas."),
        storyPoint("03", "Asistencia IA", "Encuentra respuestas con contexto."),
      ]),
    ]),
    h("span", { class: "auth-story-caption", text: "Soporte simple. Equipos más ágiles." }),
  ]);

  app.replaceChildren(h("main", { class: "auth-scene" }, [
    themeButton(true),
    story,
    h("div", { class: "auth-main" }, panel),
  ]));
  loadRegistrationAreas(registerForm);
}

async function loadRegistrationAreas(form) {
  const select = form.elements.namedItem("areaId");
  const submit = form.querySelector('[type="submit"]');
  try {
    const areas = dataOf(await authApi.registrationAreas());
    if (!Array.isArray(areas) || areas.length === 0) throw new Error("No hay áreas activas disponibles.");
    select.replaceChildren(h("option", { value: "", text: "Selecciona tu área" }));
    for (const area of areas) select.append(h("option", { value: area.id, text: area.nombre }));
    submit.disabled = false;
  } catch (error) {
    form.querySelector("[data-register-error]").textContent = error.message || "No se pudieron cargar las áreas. Intenta de nuevo.";
    submit.disabled = true;
  }
}

function modeTab(mode, label, active) {
  return h("button", {
    id: `${mode}-tab`,
    class: `auth-tab${active ? " is-active" : ""}`,
    type: "button",
    role: "tab",
    "aria-selected": String(active),
    "aria-controls": `${mode}-panel`,
    tabindex: active ? "0" : "-1",
    "data-action": "auth-mode",
    "data-mode": mode,
    text: label,
  });
}

function createLoginForm() {
  return h("form", { class: "auth-form", "data-action": "login", novalidate: true }, [
    h("h2", { class: "auth-title", text: "Qué bueno tenerte de vuelta" }),
    h("p", { class: "auth-subtitle", text: "Inicia sesión para continuar con tu trabajo." }),
    inputField("correo", "email", "Correo electrónico", ICON_MAIL, "email", "username"),
    h("p", { class: "field-error", id: "correo-error", "aria-live": "polite" }),
    passwordField("password", "Contraseña", "current-password"),
    h("p", { class: "field-error", id: "password-error", "aria-live": "polite" }),
    h("p", { class: "form-error", role: "alert", "data-login-error": "" }),
    h("button", { class: "auth-submit", type: "submit", text: "Iniciar sesión" }),
  ]);
}

function createRegisterForm() {
  return h("form", { class: "auth-form", "data-action": "register", novalidate: true }, [
    h("h2", { class: "auth-title", text: "Crea tu usuario" }),
    h("p", { class: "auth-subtitle", text: "Completa tus datos para empezar a usar la plataforma." }),
    inputField("register-name", "text", "Nombre completo", ICON_USER, "name", "name"),
    h("p", { class: "field-error", id: "register-name-error", "aria-live": "polite" }),
    inputField("register-email", "email", "Correo electrónico", ICON_MAIL, "email", "email"),
    h("p", { class: "field-error", id: "register-email-error", "aria-live": "polite" }),
    passwordField("register-password", "Contraseña", "new-password"),
    h("p", { class: "field-error", id: "register-password-error", "aria-live": "polite" }),
    passwordField("confirm-password", "Confirma tu contraseña", "new-password"),
    h("p", { class: "field-error", id: "confirm-password-error", "aria-live": "polite" }),
    h("div", { class: "auth-field" }, [
      h("label", { for: "register-area", text: "Área" }),
      h("select", {
        id: "register-area",
        name: "areaId",
        required: true,
        "aria-describedby": "register-area-error",
      }, [h("option", { value: "", text: "Cargando áreas…" })]),
    ]),
    h("p", { class: "field-error", id: "register-area-error", "aria-live": "polite" }),
    h("p", { class: "form-error", role: "alert", "data-register-error": "" }),
    h("button", { class: "auth-submit", type: "submit", text: "Crear usuario" }),
    h("p", { class: "auth-legal", text: "Al crear tu cuenta, tus datos se enviarán al backend de Next Support." }),
  ]);
}

function inputField(name, type, label, icon, autocomplete, id = name) {
  return h("div", { class: "auth-field" }, [
    h("label", { for: id, text: label }),
    h("div", { class: "auth-input" }, [
      svgIcon(icon),
      h("input", {
        id,
        name,
        type,
        required: true,
        autocomplete,
        placeholder: label,
        "aria-describedby": `${id}-error`,
      }),
    ]),
  ]);
}

function passwordField(name, label, autocomplete) {
  const id = name;
  return h("div", { class: "auth-field" }, [
    h("label", { for: id, text: label }),
    h("div", { class: "auth-input auth-input--password" }, [
      svgIcon(ICON_LOCK),
      h("input", {
        id,
        name,
        type: "password",
        required: true,
        minlength: 8,
        autocomplete,
        placeholder: label,
        "aria-describedby": `${id}-error`,
      }),
      button("Mostrar", "toggle-password", "ghost", {
        class: "auth-password-toggle",
        "data-password-target": id,
        "aria-label": "Mostrar contraseña",
        "aria-pressed": "false",
      }),
    ]),
  ]);
}

function storyPoint(number, title, description) {
  return h("div", { class: "auth-story-point" }, [
    h("span", { class: "auth-story-number", text: number }),
    h("span", {}, [h("strong", { text: title }), h("small", { text: description })]),
  ]);
}

function svgIcon(pathData) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "auth-icon");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathData);
  svg.append(path);
  return svg;
}
