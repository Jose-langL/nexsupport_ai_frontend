import { h, initials, text } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { sessionUser } from "../../core/session.js";
import { badge, button, card, notice, pageHeader } from "../../ui/base.js";

export function renderProfile() {
  const user = sessionUser();
  const isDemo = Boolean(state.session && state.session.demo);
  const userName = text(user?.nombre, isDemo ? "Sesión de demostración" : "Usuario");
  const userEmail = text(user?.correo, "Sin correo de cuenta");
  const userRole = user?.rol ?? "USUARIO";
  const userArea = typeof user?.area === "string"
    ? user.area
    : user?.area?.nombre;
  const accountStatus = user?.activo === undefined
    ? "No disponible"
    : user.activo ? "Activa" : "Inactiva";

  const identity = h("section", { class: "profile-hero" }, [
    h("span", { class: "profile-avatar", text: initials(userName) }),
    h("div", { class: "profile-identity" }, [
      h("p", { class: "profile-kicker", text: "CUENTA DE SOPORTE" }),
      h("h2", { class: "profile-name", text: userName }),
      h("p", { class: "profile-email", text: userEmail }),
      h("div", { class: "profile-badges" }, [
        badge(userRole),
        badge(isDemo ? "Modo demo" : "Sesión activa", isDemo ? "warning" : "success"),
      ]),
    ]),
  ]);

  const details = h("div", { class: "profile-details" }, [
    detail("Nombre completo", userName),
    detail("Correo electrónico", userEmail),
    detail("Rol de usuario", userRole),
    detail("Área asignada", text(userArea)),
    detail("Estado de cuenta", accountStatus),
  ]);

  const accountCards = h("div", { class: "profile-grid" }, [
    card("Resumen de cuenta", identity),
    card("Información de cuenta", details),
  ]);

  const security = h("section", { class: "profile-security panel" }, [
    h("span", { class: "profile-security-mark", "aria-hidden": "true", text: "✓" }),
    h("div", { class: "profile-security-copy" }, [
      h("h2", { text: "Sesión y seguridad" }),
      h("p", { text: "Cierra tu sesión al terminar si compartes este dispositivo." }),
    ]),
    button("Cerrar sesión", "logout", "secondary", {
      class: "button button--secondary profile-logout",
    }),
  ]);

  const content = [
    pageHeader("Mi perfil", "Consulta la información asociada a tu cuenta."),
    accountCards,
    security,
  ];

  if (isDemo) {
    content.push(notice(
      "Los datos de identidad son temporales. Inicia sesión para ver la información de tu cuenta.",
      "warning",
    ));
  }

  return content;
}

function detail(label, value) {
  return h("div", { class: "profile-detail" }, [
    h("span", { class: "profile-detail-label", text: label }),
    h("strong", { class: "profile-detail-value", text: value }),
  ]);
}
