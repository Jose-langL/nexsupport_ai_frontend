import { h } from "../core/dom.js";
import { state } from "../core/state.js";
import { button, notice } from "./base.js";
import { field } from "./forms.js";

export function openRating(responseId, existing = {}) {
  const dialog = h("dialog", {
    class: "dialog",
    id: "rating-dialog",
    "aria-labelledby": "rating-title",
  });

  const stars = [];
  for (let score = 1; score <= 5; score += 1) {
    stars.push(h("button", {
      type: "button",
      role: "radio",
      "aria-checked": "false",
      "aria-label": `${score} estrellas`,
      "data-action": "select-rating",
      "data-value": score,
      text: "☆",
    }));
  }

  const form = h("form", {
    method: "dialog",
    class: "rating-form",
    "data-action": "rate-response",
    "data-id": responseId,
  }, [
    h("h2", { id: "rating-title", text: "¿Qué tan útil fue la respuesta?" }),
    h("div", { class: "field" }, [
      h("span", { id: "rating-label", text: "Selecciona de 1 a 5 estrellas" }),
      h("div", {
        class: "star-picker",
        role: "radiogroup",
        "aria-labelledby": "rating-label",
      }, stars),
      h("input", { type: "hidden", name: "puntuacion", value: existing.score ?? "" }),
    ]),
    field("Comentario (opcional)", "comentario", {
      textarea: true,
      maxlength: 500,
      rows: 3,
      value: existing.comment ?? "",
    }),
    h("small", { class: "field-hint", "data-rating-counter": "", text: "0 / 500" }),
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [
      button("Cancelar", "close-dialog"),
      h("button", { class: "button button--primary", type: "submit" }, "Enviar calificación"),
    ]),
  ]);

  const comment = form.querySelector("textarea");
  const counter = form.querySelector("[data-rating-counter]");
  comment.addEventListener("input", function () {
    counter.textContent = `${comment.value.length} / 500`;
  });

  dialog.append(form);
  document.body.append(dialog);
  dialog.showModal();
  dialog.addEventListener("close", () => dialog.remove(), { once: true });

  if (existing.score) {
    const selectedStar = form.querySelector(`[data-value="${existing.score}"]`);
    if (selectedStar) selectedStar.click();
  }

  if (state.session?.demo) {
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    const actions = form.querySelector(".form-actions");
    form.insertBefore(
      notice("La calificación requiere una sesión real. El backend aún no ofrece autenticación.", "warning"),
      actions,
    );
  }
}
