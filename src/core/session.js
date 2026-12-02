
import { state } from "./state.js";

const SESSION_KEY = "next-support-session";


export function readSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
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
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    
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
  if (session && session.token !== undefined && session.token !== null) return session.token;
  return null;
}


export function sessionUser() {
  if (!state.session) return undefined;
  return state.session.usuario;
}


export function isAdmin() {
  const user = sessionUser();
  return Boolean(user && user.rol === "ADMINISTRADOR");
}
