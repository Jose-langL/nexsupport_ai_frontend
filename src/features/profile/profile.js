
import { h, initials, text } from "../../core/dom.js";
import { state } from "../../core/state.js";
import { sessionUser } from "../../core/session.js";
import { badge, button, card, notice, pageHeader } from "../../ui/base.js";

export function renderProfile() {
  const user = sessionUser();
  const isDemo = Boolean(state.session?.demo);

  return h("div", { class: "page" }, [
    pageHeader("Perfil", "Información de la sesión actual."),
    card("Tu cuenta", h("div", { class: "profile-card" }, [
      h("span", { class: "profile-avatar", text: initials(user?.nombre) }),
      h("div", {}, [
        h("h2", { text: text(user?.nombre, "Sesión de demostración") }),
        h("p", { text: text(user?.correo, "Sin correo de cuenta") }),
        h("div", { class: "inline-badges" }, [
          badge(user?.rol ?? "USUARIO"),
          badge(isDemo ? "Modo demo" : "Sesión activa", isDemo ? "warning" : "success"),
        ]),
        h("p", { class: "field-hint", text: `Área: ${text(user?.area?.nombre ?? user?.area, "No disponible")}` }),
      ]),
    ])),
    isDemo ? notice("Los datos de identidad son temporales. El backend aún no implementa GET /api/auth/me.", "warning") : null,
    button("Cerrar sesión", "logout", "secondary"),
  ]);
}
