import { h } from "../../core/dom.js";
import { PRIORIDADES, PRIORIDAD_LABELS } from "../../core/catalogs.js";
import { isAdmin, sessionUser } from "../../core/session.js";
import { catalogosApi, opcionesCategorias } from "../../api/catalogos.js";
import { link, notice, pageHeader } from "../../ui/base.js";
import { field, fillSelect } from "../../ui/forms.js";

async function opcionesUsuarios() {
  const body = await catalogosApi.usuarios({ activo: true });
  const usuarios = Array.isArray(body?.data) ? body.data : [];
  return usuarios.map((usuario) => {
    const area = usuario.area?.nombre ? ` · ${usuario.area.nombre}` : "";
    return { value: String(usuario.id), label: `${usuario.nombre}${area}` };
  });
}

export function renderIncidentForm(main) {
  const priorityOptions = PRIORIDADES.map((priority) => ({
    value: priority,
    label: PRIORIDAD_LABELS[priority],
  }));

  const admin = isAdmin();
  const currentUser = sessionUser();

  const categoryField = field("Categoría", "categoriaId", { select: [], required: true });
  const responsibleField = admin
    ? field("Usuario responsable", "usuarioId", {
      select: [],
      required: true,
      hint: "Como administrador puedes registrar el incidente a nombre de otra persona.",
    })
    : null;

  const ownerNotice = admin
    ? notice("El incidente se creará con estado Abierto.", "info")
    : notice(`El incidente se creará con estado Abierto a nombre de ${currentUser?.nombre ?? "tu usuario"}.`, "info");

  const form = h("form", {
    class: "form-panel",
    "data-action": "create-incident",
    novalidate: true,
  }, [
    field("Título", "titulo", { required: true, minlength: 5, maxlength: 200 }),
    field("Descripción", "descripcion", {
      textarea: true,
      required: true,
      minlength: 10,
      maxlength: 5000,
      rows: 6,
    }),
    h("div", { class: "form-grid" }, [
      categoryField,
      field("Prioridad", "prioridad", { select: priorityOptions, required: true }),
    ]),
    responsibleField,
    ownerNotice,
    h("p", { class: "form-error", role: "alert" }),
    h("div", { class: "form-actions" }, [
      link("Cancelar", "/incidentes", "button button--secondary"),
      h("button", { class: "button button--primary", type: "submit" }, "Crear incidente"),
    ]),
  ]);

  fillSelect(categoryField.querySelector("select"), opcionesCategorias);
  if (responsibleField) {
    fillSelect(responsibleField.querySelector("select"), opcionesUsuarios, currentUser?.id ?? "");
  }

  const description = form.querySelector('[name="descripcion"]');
  const counter = h("small", {
    class: "field-hint counter",
    "aria-live": "polite",
    text: "0 / 5000",
  });

  description.parentElement.append(counter);
  description.addEventListener("input", function () {
    counter.textContent = `${description.value.length} / 5000`;
  });

  const page = h("div", { class: "page page--narrow" }, [
    pageHeader("Nuevo incidente", "Describe el problema para que el equipo pueda investigarlo."),
    form,
  ]);

  main.replaceChildren(page);
}
