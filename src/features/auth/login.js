import { app, h } from "../../core/dom.js";
import { themeButton } from "../../core/theme.js";
import { button, notice } from "../../ui/base.js";
import { field } from "../../ui/forms.js";

const ICON_USER = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0";
const ICON_LOCK = "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z";

export function renderLogin() {
  document.title = "Iniciar sesión · Next Support";

  const correo = createLoginField("correo", "email", "Correo electrónico", ICON_USER);
  const password = createPasswordField();
  const demoRole = field("Rol para la sesión demo", "demoRole", {
    select: [
      { value: "USUARIO", label: "Usuario" },
      { value: "ADMINISTRADOR", label: "Administrador" },
    ],
    hint: "No uses una contraseña real en esta demostración.",
  });

  const form = h("form", {
    class: "login-form",
    "data-action": "login",
    novalidate: true,
  }, [
    h("div", { class: "login-logo" }, [
      h("span", { class: "brand-mark", "aria-hidden": "true", text: "N" }),
      h("strong", { text: "Next Support" }),
    ]),
    h("h1", { class: "login-title", text: "Iniciar sesión" }),
    h("p", { class: "login-sub", text: "Usa tu cuenta de soporte para continuar." }),
    correo,
    h("p", { class: "field-error", id: "correo-error", "aria-live": "polite" }),
    password,
    h("p", { class: "field-error", id: "password-error", "aria-live": "polite" }),
    h("p", { class: "form-error", role: "alert", "data-login-error": "" }),
    h("button", { class: "login-submit", type: "submit", text: "Entrar" }),
    h("div", { class: "login-demo" }, [
      notice("El backend todavía no ofrece autenticación. La sesión demo solo permite recorrer la interfaz y no protege datos.", "warning"),
      demoRole,
      button("Entrar en modo demo", "demo-login", "secondary"),
    ]),
  ]);

  const panel = h("section", { class: "login-card" }, [
    themeButton(true),
    h("section", { class: "login-panel" }, form),
  ]);

  app.replaceChildren(h("main", { class: "login-scene" }, panel));
}

function createLoginField(name, type, label, icon) {
  const fieldContent = h("div", { class: "login-input" }, [
    svgIcon(icon),
    h("label", { for: name, class: "sr-only", text: label }),
    h("input", {
      id: name,
      name,
      type,
      required: true,
      autocomplete: "username",
      placeholder: label,
      "aria-describedby": `${name}-error`,
    }),
  ]);

  return fieldContent;
}

function createPasswordField() {
  return h("div", { class: "login-input login-input--password" }, [
    svgIcon(ICON_LOCK),
    h("label", { for: "password", class: "sr-only", text: "Contraseña" }),
    h("input", {
      id: "password",
      name: "password",
      type: "password",
      required: true,
      minlength: 8,
      autocomplete: "current-password",
      placeholder: "Contraseña",
      "aria-describedby": "password-error",
    }),
    button("Mostrar", "toggle-password", "ghost", {
      class: "login-toggle",
      "aria-label": "Mostrar contraseña",
      "aria-pressed": "false",
    }),
  ]);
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
