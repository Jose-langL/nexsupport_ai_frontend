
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
  let timeoutLength = options.timeout;
  if (timeoutLength === undefined || timeoutLength === null) {
    timeoutLength = DEFAULT_TIMEOUT_MS;
  }
  const timeout = window.setTimeout(() => controller.abort(), timeoutLength);
  let requestHeaders = options.headers;
  if (!requestHeaders) requestHeaders = {};
  const headers = new Headers(requestHeaders);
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
      let error = {};
      if (body && body.error) error = body.error;
      if (response.status === 401) notifySessionExpired();
      const errorCode = error.code || "ERROR_INTERNO";
      const errorMessage = error.message || "No se pudo completar la solicitud.";
      throw new ApiError(response.status, errorCode, errorMessage, error.details);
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


function notifySessionExpired() {
  if (location.pathname === "/login" || !hasStoredSession()) return;
  window.setTimeout(() => window.dispatchEvent(new CustomEvent("auth:expired")), 0);
}


export function queryString(values) {
  const params = new URLSearchParams();
  const keys = Object.keys(values);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const value = values[key];
    if (value !== "" && value !== undefined && value !== null) params.set(key, String(value));
  }
  return params.toString();
}
