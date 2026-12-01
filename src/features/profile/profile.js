import { h, initials, text } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { sessionUser } from "../../core/session.js";
import { badge, button, card, notice, pageHeader } from "../../ui/base.js";

export function renderProfile() {
  const user = sessionUser();
  const isDemo = Boolean(state.session && state.session.demo);
  const userName = user ? user.nombre : undefined;
  const userEmail = user ? user.correo : undefined;
  const userRole = user ? user.rol : "USUARIO";
  let userArea;
  if (user && user.area) {
    userArea = user.area.nombre ?? user.area;
  }

  const profile = h("div", { class: "profile-card" }, [
    h("span", { class: "profile-avatar", text: initials(userName) }),
    h("div", {}, [
      h("h2", { text: text(userName, "Sesión de demostración") }),
      h("p", { text: text(userEmail, "Sin correo de cuenta") }),
      h("div", { class: "inline-badges" }, [
        badge(userRole),
        badge(isDemo ? "Modo demo" : "Sesión activa", isDemo ? "warning" : "success"),
      ]),
      h("p", { class: "field-hint", text: `Área: ${text(userArea, "No disponible")}` }),
    ]),
  ]);

  const pageContent = [
    pageHeader("Perfil", "Información de la sesión actual."),
    card("Tu cuenta", profile),
  ];

  if (isDemo) {
    pageContent.push(notice(
      "Los datos de identidad son temporales. El backend aún no implementa GET /api/auth/me.",
      "warning",
    ));
  }

  pageContent.push(button("Cerrar sesión", "logout", "secondary"));
  return h("div", { class: "page" }, pageContent);
}
