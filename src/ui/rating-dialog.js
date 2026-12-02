
import { h } from "../core/dom.js";
import { state } from "../core/state.js";
import { button, notice } from "./base.js";
import { field } from "./forms.js";


export function openRating(responseId, existing = {}) {
  const dialog = h("dialog", { class: "dialog", id: "rating-dialog", "aria-labelledby": "rating-title" });

  const stars = h("div", { class: "star-picker", role: "radiogroup", "aria-labelledby": "rating-label" },
    [1, 2, 3, 4, 5].map((value) => h("button", {
      type: "button", role: "radio", "aria-checked": "false", "aria-label": `${value} estrellas`,
      "data-action": "select-rating", "data-value": value, text: "☆",
    })));

  const form = h("form", { method: "dialog", class: "rating-form", "data-action": "rate-response", "data-id": responseId }, [
    h("h2", { id: "rating-title", text: "¿Qué tan útil fue la respuesta?" }),
    h("div", { class: "field" }, [
      h("span", { id: "rating-label", text: "Selecciona de 1 a 5 estrellas" }),
      stars,
      h("input", { type: "hidden", name: "puntuacion", value: existing.score ?? "" }),
    ]),
    field("Comentario (opcional)", "comentario", { textarea: true, maxlength: 500, rows: 3, value: existing.comment ?? "" }),
    h("small", { class: "field-hint", "data-rating-counter": "", text: "0 / 500" }),
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [
      button("Cancelar", "close-dialog"),
      h("button", { class: "button button--primary", type: "submit" }, "Enviar calificación"),
    ]),
  ]);

  form.querySelector("textarea").addEventListener("input", (event) => {
    form.querySelector("[data-rating-counter]").textContent = `${event.target.value.length} / 500`;
  });

  dialog.append(form);
  document.body.append(dialog);
  dialog.showModal();
  dialog.addEventListener("close", () => dialog.remove(), { once: true });

  if (existing.score) form.querySelector(`[data-value="${existing.score}"]`)?.click();

  if (state.session?.demo) {
    form.querySelector('[type="submit"]').disabled = true;
    form.insertBefore(notice("La calificación requiere una sesión real. El backend aún no ofrece autenticación.", "warning"), form.querySelector(".form-actions"));
  }
}
