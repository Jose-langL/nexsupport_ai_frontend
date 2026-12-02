
import { dataOf, escapePath } from "../core/dom.js";
import { state } from "../core/state.js";
import { navigate, redirectTarget, refreshRoute } from "../core/navigation.js";
import { saveSession } from "../core/session.js";
import { authApi } from "../api/auth.js";
import { incidentesApi } from "../api/incidentes.js";
import { articulosApi } from "../api/articulos.js";
import { asistenteApi } from "../api/asistente.js";
import { errorMessage } from "../api/errors.js";
import { formValues, setBusy, setFormError, validationError } from "../ui/forms.js";
import { showToast } from "../ui/toast.js";
import { setConnectionFrom } from "../ui/connection.js";
import { loadingState } from "../ui/base.js";
import { renderAssistantResult } from "../features/incidents/assistant.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_BY_ERROR_CODE = { CATEGORIA_INEXISTENTE: "categoriaId", USUARIO_INEXISTENTE: "usuarioId" };

const HANDLERS = {
  filters: submitFilters,
  login: submitLogin,
  "create-incident": submitCreateIncident,
  "change-incident-state": submitChangeState,
  "ask-assistant": submitAssistant,
  "rate-response": submitRating,
  "create-article": (form, values) => submitArticle(form, values, true),
  "update-article": (form, values) => submitArticle(form, values, false),
};


export async function handleSubmit(event) {
  const form = event.target.closest("form[data-action]");
  const handler = form && HANDLERS[form.dataset.action];
  if (!handler) return;
  event.preventDefault();
  await handler(form, formValues(form));
}


function submitFilters(form, values) {
  if (values.fechaInicio && values.fechaFin && values.fechaInicio > values.fechaFin) {
    return setFormError(form, "La fecha inicial debe ser anterior o igual a la fecha final.");
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value === true ? "true" : value);
  }
  navigate(`${form.dataset.route}${params.size ? `?${params}` : ""}`);
}


async function submitLogin(form, values) {
  const errorOutput = form.querySelector("[data-login-error]");
  errorOutput.textContent = "";

  const correo = String(values.correo ?? "").trim();
  if (!EMAIL_PATTERN.test(correo)) return setFormError(form, "Escribe un correo válido.", "correo");
  if (String(values.password ?? "").length < 8) return setFormError(form, "La contraseña debe tener al menos 8 caracteres.", "password");

  setBusy(form, true, "Verificando…");
  try {
    const body = dataOf(await authApi.login(correo.toLowerCase(), values.password));
    saveSession({ usuario: body.usuario, token: body.token, demo: false });
    navigate(redirectTarget(), { replace: true });
  } catch (error) {
    errorOutput.textContent = loginMessage(error);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

function loginMessage(error) {
  if (error.code === "RUTA_NO_ENCONTRADA") return "El backend aún no implementa el acceso. Puedes usar el modo de demostración.";
  if (error.status === 401) return "Correo o contraseña incorrectos.";
  if (error.status === 403) return "Tu cuenta no tiene acceso. Contacta a soporte.";
  return errorMessage(error);
}

async function submitCreateIncident(form, values) {
  const invalid = validationError(values);
  if (invalid) return setFormError(form, invalid.message, invalid.name);

  setBusy(form, true, "Creando…");
  try {
    const body = dataOf(await incidentesApi.crear({
      titulo: values.titulo.trim(),
      descripcion: values.descripcion.trim(),
      categoriaId: Number(values.categoriaId),
      prioridad: values.prioridad,
      usuarioId: Number(values.usuarioId),
    }));
    showToast(`Incidente #${body.id} creado.`);
    navigate(`/incidentes/${escapePath(body.id)}`);
  } catch (error) {
    setFormError(form, errorMessage(error), FIELD_BY_ERROR_CODE[error.code] ?? null);
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}

async function submitChangeState(form, values) {
  const isFinalState = ["RESUELTO", "CERRADO"].includes(values.estado);
  const changed = values.estado !== form.dataset.currentState;
  if (isFinalState && changed && form.dataset.hasConsultas === "true"
    && !window.confirm("Este incidente tiene consultas al asistente. ¿Quieres cambiarlo a un estado final?")) {
    return;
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
  const descripcion = String(values.descripcion ?? "").trim();
  if (!descripcion) return setFormError(form, "Escribe una descripción del problema.", "assistant-description");

  setBusy(form, true, "Buscando en la base…");
  state.assistantQuestion = values.descripcion;
  document.querySelector(".assistant-result")?.replaceChildren(loadingState("Consultando al asistente"));

  try {
    state.assistantResult = dataOf(await asistenteApi.consultar({ incidenteId: Number(form.dataset.id), descripcion }));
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
  if (!Number.isInteger(score) || score < 1 || score > 5) return setFormError(form, "Selecciona una calificación de 1 a 5.");

  setBusy(form, true, "Enviando…");
  try {
    await asistenteApi.calificar(form.dataset.id, { puntuacion: score, comentario: String(values.comentario ?? "").trim() || undefined });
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
  if (invalid) return setFormError(form, invalid.message, invalid.name);

  const body = {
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
    const response = dataOf(await (isCreate ? articulosApi.crear(body) : articulosApi.actualizar(form.dataset.id, body)));
    const item = response?.data ?? response;
    const reindexFailed = response?.reindexacion === "fallida" || response?.reindexacion?.estado === "fallida";
    if (reindexFailed) showToast("Guardado. No se pudo indexar; reintenta más tarde.", "warning");
    else showToast("Artículo guardado.");
    navigate(`/conocimiento/${escapePath(item.id)}`);
  } catch (error) {
    setFormError(form, errorMessage(error));
    setConnectionFrom(error);
  } finally {
    setBusy(form, false);
  }
}
