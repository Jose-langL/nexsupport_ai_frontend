
import { h } from "../core/dom.js";


export function field(label, name, options = {}) {
  const id = options.id ?? name;
  const describedBy = [options.hint ? `${id}-hint` : null, `${id}-error`].filter(Boolean).join(" ");

  let control;
  if (options.select) {
    control = h("select", { id, name, required: options.required, "aria-describedby": describedBy }, [
      h("option", { value: "", selected: !options.value, text: options.placeholder ?? "Selecciona…" }),
      ...options.select.map((item) => h("option", { value: item.value, selected: String(item.value) === String(options.value), text: item.label })),
    ]);
  } else if (options.textarea) {
    control = h("textarea", {
      id, name, rows: options.rows ?? 4, required: options.required, maxlength: options.maxlength,
      placeholder: options.placeholder, "aria-describedby": describedBy,
    }, options.value ?? "");
  } else {
    control = h("input", {
      id, name, type: options.type ?? "text", required: options.required, minlength: options.minlength,
      maxlength: options.maxlength, value: options.value, placeholder: options.placeholder, "aria-describedby": describedBy,
    });
  }

  return h("div", { class: "field" }, [
    h("label", { for: id, text: label }),
    control,
    options.hint ? h("small", { id: `${id}-hint`, class: "field-hint", text: options.hint }) : null,
    h("p", { class: "field-error", id: `${id}-error`, "aria-live": "polite" }),
  ]);
}


export function switchField(label, name, checked) {
  return h("label", { class: "switch-field" }, [
    h("input", { type: "checkbox", role: "switch", name, checked }),
    h("span", { class: "switch-visual", "aria-hidden": "true" }),
    h("span", { text: label }),
  ]);
}


export function setFormError(form, message, fieldName = null) {
  if (fieldName) {
    const input = form.elements.namedItem(fieldName);
    if (input) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
      const error = form.querySelector(`#${input.id}-error`);
      if (error) error.textContent = message;
      return;
    }
  }
  const output = form.querySelector(".form-error");
  if (output) output.textContent = message;
}


export function validationError(values) {
  const rules = {
    titulo: [5, 200, "El título debe tener entre 5 y 200 caracteres."],
    descripcion: [10, 5000, "La descripción debe tener entre 10 y 5000 caracteres."],
    problema: [1, 5000, "Escribe el problema."],
    sintomas: [1, 5000, "Escribe los síntomas."],
    causa: [1, 5000, "Escribe la causa."],
    solucion: [1, 5000, "Escribe la solución."],
  };
  for (const [name, [min, max, message]] of Object.entries(rules)) {
    if (name in values && (String(values[name]).trim().length < min || String(values[name]).length > max)) {
      return { name, message };
    }
  }
  for (const name of ["categoriaId", "usuarioId", "prioridad"]) {
    if (name in values && !values[name]) return { name, message: "Completa este campo." };
  }
  return null;
}


export function setBusy(form, busy, label = "Guardando…") {
  const submit = form.querySelector('[type="submit"]');
  if (!submit) return;
  if (busy) {
    submit.dataset.originalText = submit.textContent;
    submit.textContent = label;
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
  } else {
    submit.textContent = submit.dataset.originalText ?? submit.textContent;
    submit.disabled = false;
    submit.removeAttribute("aria-busy");
  }
}


export function formValues(form) {
  const values = Object.fromEntries(new FormData(form));
  for (const check of form.querySelectorAll('input[type="checkbox"]')) {
    values[check.name] = check.checked ? (check.value || true) : false;
  }
  return values;
}
