import { dataOf, escapePath } from "../core/dom.js";
import { state } from "../core/state.js";
import { navigate, redirectTarget, refreshRoute } from "../core/navigation.js";
import { saveSession } from "../core/session.js";
import { authApi } from "../api/auth.js";
import { incidentesApi } from "../api/incidentes.js";
import { articulosApi } from "../api/articulos.js";
import { catalogosApi, invalidarCategorias } from "../api/catalogos.js";
import { asistenteApi } from "../api/asistente.js";
import { errorMessage } from "../api/errors.js";
import { formValues, setBusy, setFormError, validationError } from "../ui/forms.js";
import { showToast } from "../ui/toast.js";
import { setConnectionFrom } from "../ui/connection.js";
import { loadingState } from "../ui/base.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_BY_ERROR_CODE = {
  CATEGORIA_INEXISTENTE: "categoriaId",
  USUARIO_INEXISTENTE: "usuarioId",
};

export async function handleSubmit(event) {
  const form = event.target.closest("form[data-action]");
  if (!form) return;

  const action = form.dataset.action;
  if (action === "filters") {
    event.preventDefault();
    submitFilters(form, formValues(form));
    return;
  }
  if (action === "login") {
    event.preventDefault();
    await submitLogin(form, formValues(form));
    return;
  }
  if (action === "register") {
    event.preventDefault();
    await submitRegister(form, formValues(form));
    return;
  }
  if (action === "create-incident") {
    event.preventDefault();
    await submitCreateIncident(form, formValues(form));
    return;
  }
  if (action === "change-incident-state") {
    event.preventDefault();
    await submitChangeState(form, formValues(form));
    return;
  }
  if (action === "ask-assistant") {
    event.preventDefault();
    await submitAssistant(form, formValues(form));
    return;
  }
  if (action === "rate-response") {
    event.preventDefault();
    await submitRating(form, formValues(form));
    return;
  }
  if (action === "create-article") {
    event.preventDefault();
    await submitArticle(form, formValues(form), true);
    return;
  }
  if (action === "update-article") {
    event.preventDefault();
    await submitArticle(form, formValues(form), false);
    return;
  }
  if (action === "admin-create") {
    event.preventDefault();
    await submitAdminCreate(form, formValues(form));
  }
}

function submitFilters(form, values) {
  if (values.fechaInicio && values.fechaFin && values.fechaInicio > values.fechaFin) {
    setFormError(form, "La fecha inicial debe ser anterior o igual a la fecha final.");
    return;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value === true ? "true" : value);
  }

  let route = form.dataset.route;
  if (params.size) route += `?${params}`;
  navigate(route);
}

async function submitLogin(form, values) {
  const errorOutput = form.querySelector("[data-login-error]");
  errorOutput.textContent = "";

  const email = String(values.correo ?? "").trim();
  if (!EMAIL_PATTERN.test(email)) {
    setFormError(form, "Escribe un correo válido.", "correo");
    return;
  }
  if (!String(values.password ?? "")) {
    setFormError(form, "Escribe tu contraseña.", "password");
    return;
  }

  setBusy(form, true, "Verificando…");

  try {
    const response = await authApi.login(email.toLowerCase(), values.password);
    const userData = dataOf(response);
    saveSession({ usuario: userData.usuario, token: userData.token, demo: false });
    navigate(redirectTarget(), { replace: true });
  } catch (error) {
    errorOutput.textContent = loginMessage(error);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

function loginMessage(error) {
  if (error.code === "RUTA_NO_ENCONTRADA") {
    return "El servicio de acceso no está disponible en este momento.";
  }
  if (error.status === 401) return "Correo o contraseña incorrectos.";
  if (error.status === 403) return "Tu cuenta no tiene acceso. Contacta a soporte.";
  return errorMessage(error);
}

async function submitRegister(form, values) {
  form.querySelector("[data-register-error]").textContent = "";
  const name = String(values["register-name"] ?? "").trim();
  const email = String(values["register-email"] ?? "").trim().toLowerCase();
  const password = String(values["register-password"] ?? "");
  const confirmation = String(values["confirm-password"] ?? "");
  const areaId = values.areaId;

  if (name.length < 2 || name.length > 120) {
    setFormError(form, "Escribe tu nombre completo (2–120 caracteres).", "register-name");
    return;
  }
  if (!EMAIL_PATTERN.test(email)) {
    setFormError(form, "Escribe un correo válido.", "register-email");
    return;
  }
  if (password.length < 8 || password.length > 128 || new TextEncoder().encode(password).length > 72) {
    setFormError(form, "La contraseña debe tener 8 caracteres como mínimo y no superar 72 bytes.", "register-password");
    return;
  }
  if (password !== confirmation) {
    setFormError(form, "Las contraseñas no coinciden.", "confirm-password");
    return;
  }
  if (!areaId) {
    setFormError(form, "Selecciona tu área.", "areaId");
    return;
  }

  setBusy(form, true, "Creando cuenta…");
  try {
    const response = await authApi.register({ nombre: name, correo: email, password, areaId });
    const session = dataOf(response);
    saveSession({ usuario: session.usuario, token: session.token, demo: false });
    navigate(redirectTarget(), { replace: true });
  } catch (error) {
    const message = error.status === 409
      ? "Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo."
      : error.code === "AREA_INEXISTENTE"
        ? "El área seleccionada ya no está disponible. Vuelve a elegir una."
        : error.code === "DEMASIADOS_INTENTOS_REGISTRO"
          ? "Se alcanzó el límite de registros. Intenta de nuevo más tarde."
          : errorMessage(error);
    setFormError(form, message);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

async function submitCreateIncident(form, values) {
  const invalid = validationError(values);
  if (invalid) {
    setFormError(form, invalid.message, invalid.name);
    return;
  }

  setBusy(form, true, "Creando…");

  try {
    const incidentData = {
      titulo: values.titulo.trim(),
      descripcion: values.descripcion.trim(),
      categoriaId: Number(values.categoriaId),
      prioridad: values.prioridad,
    };
    if (values.usuarioId) incidentData.usuarioId = Number(values.usuarioId);
    const response = await incidentesApi.crear(incidentData);
    const incident = dataOf(response);
    showToast(`Incidente #${incident.id} creado.`);
    navigate(`/incidentes/${escapePath(incident.id)}`);
  } catch (error) {
    const fieldName = FIELD_BY_ERROR_CODE[error.code] || null;
    setFormError(form, errorMessage(error), fieldName);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

async function submitChangeState(form, values) {
  const finalStates = ["RESUELTO", "CERRADO"];
  const isFinalState = finalStates.includes(values.estado);
  const hasChanged = values.estado !== form.dataset.currentState;
  const hasAssistantRequests = form.dataset.hasConsultas === "true";

  if (isFinalState && hasChanged && hasAssistantRequests) {
    const shouldContinue = window.confirm(
      "Este incidente tiene consultas al asistente. ¿Quieres cambiarlo a un estado final?",
    );
    if (!shouldContinue) return;
  }

  setBusy(form, true, "Actualizando…");

  try {
    await incidentesApi.cambiarEstado(form.dataset.id, values.estado);
    showToast("Estado actualizado.");
    refreshRoute();
  } catch (error) {
    showToast(errorMessage(error), "error");
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

async function submitAssistant(form, values) {
  const description = String(values.descripcion ?? "").trim();
  if (!description) {
    setFormError(form, "Escribe una descripción del problema.", "assistant-description");
    return;
  }

  setBusy(form, true, "Buscando en la base…");
  state.assistantQuestion = values.descripcion;

  const result = document.querySelector(".assistant-result");
  if (result) result.replaceChildren(loadingState("Consultando al asistente"));

  try {
    const response = await asistenteApi.consultar({
      incidenteId: Number(form.dataset.id),
      descripcion: description,
    });
    state.assistantResult = dataOf(response);
  } catch (error) {
    state.assistantResult = { error };
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }

  refreshRoute();
}

async function submitRating(form, values) {
  const score = Number(values.puntuacion);
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    setFormError(form, "Selecciona una calificación de 1 a 5.");
    return;
  }

  setBusy(form, true, "Enviando…");

  try {
    const comment = String(values.comentario ?? "").trim();
    const rating = { puntuacion: score };
    if (comment) rating.comentario = comment;

    await asistenteApi.calificar(form.dataset.id, rating);
    form.closest("dialog").close();
    showToast("Calificación guardada.");
  } catch (error) {
    setFormError(form, errorMessage(error));
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

async function submitArticle(form, values, isCreate) {
  const invalid = validationError(values);
  if (invalid) {
    setFormError(form, invalid.message, invalid.name);
    return;
  }

  const articleData = {
    titulo: values.titulo.trim(),
    problema: values.problema.trim(),
    sintomas: values.sintomas.trim(),
    causa: values.causa.trim(),
    solucion: values.solucion.trim(),
    activo: Boolean(values.activo),
    verificado: Boolean(values.verificado),
  };

  setBusy(form, true, "Guardando…");

  try {
    const response = isCreate
      ? await articulosApi.crear(articleData)
      : await articulosApi.actualizar(form.dataset.id, articleData);

    const article = dataOf(response);
    const reindex = response?.reindexacion;
    const reindexState = String(reindex?.estado ?? reindex ?? "").toLowerCase();
    const indexingFailed = reindexState === "fallida" || reindexState === "error";

    if (indexingFailed) {
      showToast("Guardado. No se pudo indexar; reintenta más tarde.", "warning");
    } else {
      showToast("Artículo guardado.");
    }

    navigate(`/conocimiento/${escapePath(article.id)}`);
  } catch (error) {
    setFormError(form, errorMessage(error));
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

const ADMIN_CREATORS = {
  categorias: {
    create: (values) => catalogosApi.crearCategoria({
      nombre: values.nombre.trim(),
      descripcion: values.descripcion?.trim() || null,
    }),
    validate: (values) => (values.nombre?.trim().length >= 2 ? null : ["nombre", "El nombre debe tener entre 2 y 80 caracteres."]),
    done: (item) => {
      invalidarCategorias();
      return `Categoría «${item.nombre}» creada.`;
    },
  },
  areas: {
    create: (values) => catalogosApi.crearArea({
      nombre: values.nombre.trim(),
      descripcion: values.descripcion?.trim() || null,
      activo: Boolean(values.activo),
    }),
    validate: (values) => (values.nombre?.trim().length >= 2 ? null : ["nombre", "El nombre debe tener entre 2 y 80 caracteres."]),
    done: (item) => `Área «${item.nombre}» creada.`,
  },
  usuarios: {
    create: (values) => catalogosApi.crearUsuario({
      nombre: values.nombre.trim(),
      correo: values.correo.trim().toLowerCase(),
      password: values.password,
      rol: values.rol,
      areaId: Number(values.areaId),
      activo: Boolean(values.activo),
    }),
    validate: (values) => {
      if ((values.nombre?.trim().length ?? 0) < 2) return ["nombre", "El nombre debe tener entre 2 y 120 caracteres."];
      if (!EMAIL_PATTERN.test(values.correo?.trim() ?? "")) return ["correo", "Escribe un correo válido."];
      const password = String(values.password ?? "");
      if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
        return ["password", "La contraseña debe tener 8 caracteres como mínimo y no superar 72 bytes."];
      }
      if (!values.rol) return ["rol", "Selecciona un rol."];
      if (!values.areaId) return ["areaId", "Selecciona un área."];
      return null;
    },
    done: (item) => `Usuario «${item.nombre}» creado.`,
  },
};

async function submitAdminCreate(form, values) {
  const creator = ADMIN_CREATORS[form.dataset.section];
  if (!creator) return;

  const invalid = creator.validate(values);
  if (invalid) {
    setFormError(form, invalid[1], invalid[0]);
    return;
  }

  setBusy(form, true, "Guardando…");
  try {
    const item = dataOf(await creator.create(values));
    showToast(creator.done(item));
    refreshRoute();
  } catch (error) {
    const message = error.code === "REGISTRO_DUPLICADO"
      ? "Ya existe un registro con ese nombre o correo."
      : errorMessage(error);
    setFormError(form, message);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}
