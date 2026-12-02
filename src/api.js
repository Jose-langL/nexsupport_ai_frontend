const API_BASE = "/api";

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, options = {}) {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new TypeError("Las peticiones deben usar una ruta relativa del API.");
  }
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), options.timeout ?? 30_000);
  const headers = new Headers(options.headers ?? {});
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  try {
    const session = JSON.parse(sessionStorage.getItem("next-support-session") ?? "null");
    if (session?.token) headers.set("Authorization", `Bearer ${session.token}`);
  } catch { /* Cookie sessions do not need a browser token. */ }
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
      credentials: "same-origin",
    });
    if (response.status === 204) return { data: null };
    let body;
    try {
      body = await response.json();
    } catch {
      throw new ApiError(response.status, "RESPUESTA_INVALIDA", "El servidor devolvió una respuesta inválida.");
    }
    if (!response.ok) {
      const error = body?.error ?? {};
      if (response.status === 401) {
        try {
          if (location.pathname !== "/login" && sessionStorage.getItem("next-support-session")) {
            window.setTimeout(() => window.dispatchEvent(new CustomEvent("auth:expired")), 0);
          }
        } catch { /* In-memory session handling is owned by the application shell. */ }
      }
      throw new ApiError(response.status, error.code ?? "ERROR_INTERNO", error.message ?? "No se pudo completar la solicitud.", error.details);
    }
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") throw new ApiError(0, "TIEMPO_AGOTADO", "La solicitud tardó demasiado.");
    throw new ApiError(0, "RED_NO_DISPONIBLE", "No hay conexión con el servidor.");
  } finally {
    window.clearTimeout(timeout);
  }
}

export function queryString(values) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== "" && value !== undefined && value !== null) params.set(key, String(value));
  }
  return params.toString();
}

export function errorMessage(error) {
  const messages = {
    RED_NO_DISPONIBLE: "No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.",
    DB_NO_DISPONIBLE: "El servicio no está disponible en este momento.",
    INCIDENTE_NO_ENCONTRADO: "No encontramos este incidente.",
    ARTICULO_NO_ENCONTRADO: "No encontramos este artículo.",
    ASISTENTE_NO_DISPONIBLE: "El asistente no está disponible. Inténtalo de nuevo.",
    ASISTENTE_ERROR: "El asistente registró un error. Puedes volver a consultar.",
    N8N_RESPUESTA_INVALIDA: "El asistente devolvió una respuesta inválida.",
    ASISTENTE_SIN_TEXTO: "El asistente no devolvió una solución.",
    N8N_TIMEOUT: "El asistente tardó demasiado. Inténtalo de nuevo.",
    REINDEXACION_FALLIDA: "Se guardó el artículo, pero no se pudo indexar.",
    TIEMPO_AGOTADO: "La solicitud tardó demasiado. Inténtalo de nuevo.",
    ERROR_INTERNO: "Ocurrió un error inesperado. Inténtalo de nuevo.",
  };
  return messages[error?.code] ?? error?.message ?? messages.ERROR_INTERNO;
}

export const saludApi = {
  verificar: () => apiRequest("/health"),
};

export const incidentesApi = {
  listar: (filters) => apiRequest(`/incidentes?${queryString({ page: 1, limit: 20, ...filters })}`),
  obtener: (id) => apiRequest(`/incidentes/${encodeURIComponent(id)}`),
  crear: (body) => apiRequest("/incidentes", { method: "POST", body: JSON.stringify(body) }),
  cambiarEstado: (id, estado) => apiRequest(`/incidentes/${encodeURIComponent(id)}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) }),
  asistencias: (id) => apiRequest(`/incidentes/${encodeURIComponent(id)}/asistencias`),
};

export const articulosApi = {
  listar: (filters) => apiRequest(`/articulos?${queryString({ page: 1, limit: 20, ...filters })}`),
  obtener: (id) => apiRequest(`/articulos/${encodeURIComponent(id)}`),
  crear: (body) => apiRequest("/articulos", { method: "POST", body: JSON.stringify(body) }),
  actualizar: (id, body) => apiRequest(`/articulos/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(body) }),
  cambiarEstado: (id, body) => apiRequest(`/articulos/${encodeURIComponent(id)}/estado`, { method: "PATCH", body: JSON.stringify(body) }),
  reindexar: (articuloId) => apiRequest("/articulos/reindexar", { method: "POST", body: JSON.stringify(articuloId ? { articuloId, motivo: "manual" } : { motivo: "manual" }), timeout: 60_000 }),
};

export const asistenteApi = {
  consultar: (body) => apiRequest("/asistente/consultar", { method: "POST", body: JSON.stringify(body), timeout: 45_000 }),
  calificar: (respuestaId, body) => apiRequest(`/respuestas/${encodeURIComponent(respuestaId)}/calificaciones`, { method: "POST", body: JSON.stringify(body) }),
};

export const analiticaApi = {
  dashboard: (filters) => apiRequest(`/analitica/dashboard?${queryString(filters)}`),
  resumen: (filters) => apiRequest(`/analitica/resumen?${queryString(filters)}`),
  tendencia: (filters) => apiRequest(`/analitica/tendencia-semanal?${queryString(filters)}`),
  categorias: (filters) => apiRequest(`/analitica/por-categoria?${queryString(filters)}`),
  rag: (filters) => apiRequest(`/analitica/rag?${queryString(filters)}`),
  calificaciones: (filters) => apiRequest(`/analitica/calificaciones?${queryString(filters)}`),
};
