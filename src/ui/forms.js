import { h } from "../core/dom.js";

export function field(label, name, options = {}) {
  const id = options.id || name;
  let describedBy = `${id}-error`;
  if (options.hint) describedBy = `${id}-hint ${describedBy}`;

  let control;

  if (options.select) {
    const placeholder = options.placeholder || "Selecciona…";
    const choices = [h("option", {
      value: "",
      selected: !options.value,
      text: placeholder,
    })];

    for (const item of options.select) {
      choices.push(h("option", {
        value: item.value,
        selected: String(item.value) === String(options.value),
        text: item.label,
      }));
    }

    control = h("select", {
      id,
      name,
      required: options.required,
      "aria-describedby": describedBy,
    }, choices);
  } else if (options.textarea) {
    control = h("textarea", {
      id,
      name,
      rows: options.rows ?? 4,
      required: options.required,
      maxlength: options.maxlength,
      placeholder: options.placeholder,
      "aria-describedby": describedBy,
    }, options.value ?? "");
  } else {
    control = h("input", {
      id,
      name,
      type: options.type ?? "text",
      required: options.required,
      minlength: options.minlength,
      maxlength: options.maxlength,
      value: options.value,
      placeholder: options.placeholder,
      "aria-describedby": describedBy,
    });
  }

  const elementos = [
    h("label", { for: id, text: label }),
    control,
  ];

  if (options.hint) {
    elementos.push(h("small", {
      id: `${id}-hint`,
      class: "field-hint",
      text: options.hint,
    }));
  }

  elementos.push(h("p", {
    class: "field-error",
    id: `${id}-error`,
    "aria-live": "polite",
  }));

  return h("div", { class: "field" }, elementos);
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
    problema: [10, 5000, "El problema debe tener entre 10 y 5000 caracteres."],
    sintomas: [10, 5000, "Los síntomas deben tener entre 10 y 5000 caracteres."],
    causa: [10, 5000, "La causa debe tener entre 10 y 5000 caracteres."],
    solucion: [10, 5000, "La solución debe tener entre 10 y 5000 caracteres."],
  };

  for (const name of Object.keys(rules)) {
    if (!(name in values)) continue;

    const [minimum, maximum, message] = rules[name];
    const value = String(values[name]);
    if (value.trim().length < minimum || value.length > maximum) {
      return { name, message };
    }
  }

  const requiredFields = ["categoriaId", "usuarioId", "prioridad"];
  for (const name of requiredFields) {
    if (name in values && !values[name]) {
      return { name, message: "Completa este campo." };
    }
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
    return;
  }

  submit.textContent = submit.dataset.originalText ?? submit.textContent;
  submit.disabled = false;
  submit.removeAttribute("aria-busy");
}

export function formValues(form) {
  const valores = Object.fromEntries(new FormData(form));
  const casillas = form.querySelectorAll('input[type="checkbox"]');

  for (const casilla of casillas) {
    if (casilla.checked) {
      valores[casilla.name] = casilla.value || true;
    } else {
      valores[casilla.name] = false;
    }
  }

  return valores;
}

/**
 * Carga opciones remotas en un <select> ya renderizado. Mantiene la opción vacía
 * inicial y marca el valor seleccionado. Si falla, deja un mensaje en el hint.
 */
export async function fillSelect(select, loadOptions, selectedValue = "", placeholder = "Selecciona…") {
  if (!select) return;
  select.disabled = true;
  select.replaceChildren(h("option", { value: "", text: "Cargando…" }));

  try {
    const options = await loadOptions();
    select.replaceChildren(h("option", { value: "", text: placeholder }));
    for (const option of options) {
      select.append(h("option", {
        value: option.value,
        selected: String(option.value) === String(selectedValue),
        text: option.label,
      }));
    }
    select.disabled = false;
  } catch (error) {
    select.replaceChildren(h("option", { value: "", text: "No se pudo cargar" }));
    const errorOutput = document.getElementById(`${select.id}-error`);
    if (errorOutput) errorOutput.textContent = error?.message || "No se pudo cargar el catálogo.";
  }
}
