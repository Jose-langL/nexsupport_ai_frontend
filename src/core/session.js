import { state } from "./state.js";

const SESSION_KEY = "next-support-session";

export function readSession() {
  try {
    const sessionText = sessionStorage.getItem(SESSION_KEY);
    if (!sessionText) return null;
    return JSON.parse(sessionText);
  } catch {
    return null;
  }
}

export function initSession() {
  state.session = readSession();
}

export function saveSession(session) {
  state.session = session;

  try {
    if (session) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    return;
  }
}

export function hasStoredSession() {
  try {
    return Boolean(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return false;
  }
}

export function getStoredToken() {
  const session = readSession();
  if (!session || session.token === undefined || session.token === null) return null;
  return session.token;
}

export function sessionUser() {
  if (!state.session) return undefined;
  return state.session.usuario;
}

export function isAdmin() {
  const user = sessionUser();
  return Boolean(user && user.rol === "ADMINISTRADOR");
}
