import { getStoredToken, hasStoredSession } from "../core/session.js";

export const API_BASE = "/api";
const DEFAULT_TIMEOUT_MS = 30_000;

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
  const timeoutLength = options.timeout ?? DEFAULT_TIMEOUT_MS;
  const timeout = window.setTimeout(() => controller.abort(), timeoutLength);
  const headers = new Headers(options.headers || {});

  if (options.body !== undefined) headers.set("Content-Type", "application/json");

  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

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
      const error = body && body.error ? body.error : {};
      if (response.status === 401) notifySessionExpired();

      throw new ApiError(
        response.status,
        error.code || "ERROR_INTERNO",
        error.message || "No se pudo completar la solicitud.",
        error.details,
      );
    }

    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") {
      throw new ApiError(0, "TIEMPO_AGOTADO", "La solicitud tardó demasiado.");
    }
    throw new ApiError(0, "RED_NO_DISPONIBLE", "No hay conexión con el servidor.");
  } finally {
    window.clearTimeout(timeout);
  }
}

function notifySessionExpired() {
  if (location.pathname === "/login" || !hasStoredSession()) return;
  window.setTimeout(() => {
    window.dispatchEvent(new CustomEvent("auth:expired"));
  }, 0);
}

export function queryString(values) {
  const params = new URLSearchParams();

  for (const key of Object.keys(values)) {
    const value = values[key];
    if (value === "" || value === undefined || value === null) continue;
    params.set(key, String(value));
  }

  return params.toString();
}
