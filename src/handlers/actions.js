
import { dataOf, h } from "../core/dom.js";
import { state } from "../core/state.js";
import { navigate, redirectTarget, refreshRoute } from "../core/navigation.js";
import { saveSession } from "../core/session.js";
import { toggleTheme } from "../core/theme.js";
import { articulosApi } from "../api/articulos.js";
import { errorMessage } from "../api/errors.js";
import { notice } from "../ui/base.js";
import { openRating } from "../ui/rating-dialog.js";
import { checkConnection, setConnectionFrom } from "../ui/connection.js";
import { closeMobileMenu } from "../ui/shell.js";
import { dismissToast, showToast } from "../ui/toast.js";


export async function handleAction(event) {
  const node = event.target.closest("[data-action]");
  if (!node || node.matches("form")) return;

  switch (node.dataset.action) {
    case "logout": return logout();
    case "demo-login": return demoLogin();
    case "dismiss-toast": return dismissToast();
    case "go-back": return history.length > 1 ? history.back() : navigate("/dashboard");
    case "refresh-page": return refreshRoute();
    case "check-connection": return checkConnection();
    case "toggle-theme": return toggleTheme();
    case "toggle-password": return togglePassword(node);
    case "toggle-menu": return toggleMenu(node);
    case "close-menu": return closeMobileMenu();
    case "open-rating": return openRating(node.dataset.responseId, {
      score: node.dataset.score ? Number(node.dataset.score) : null,
      comment: node.dataset.comment ?? "",
    });
    case "close-dialog": return node.closest("dialog")?.close();
    case "select-rating": return selectRating(node);
    case "retry-assistant": return retryAssistant();
    case "reindex-all":
    case "reindex-article": return reindex(node, node.dataset.action);
    case "copy-hash": return copyHash(node);
    default: return;
  }
}

function logout() {
  saveSession(null);
  state.assistantResult = null;
  navigate("/login", { replace: true });
}


function demoLogin() {
  const role = document.querySelector("[name=demoRole]")?.value ?? "USUARIO";
  const usuario = role === "ADMINISTRADOR"
    ? { id: 1, nombre: "Ana Morales", correo: "ana.morales@example.com", rol: role, activo: true, area: { id: 1, nombre: "TI" } }
    : { id: 2, nombre: "Luis Ramírez", correo: "luis.ramirez@example.com", rol: role, activo: true, area: { id: 2, nombre: "Soporte" } };
  saveSession({ usuario, demo: true });
  navigate(redirectTarget(), { replace: true });
}

function togglePassword(node) {
  const input = document.querySelector('[name="password"]');
  if (!input) return;
  const showing = input.type === "password";
  input.type = showing ? "text" : "password";
  node.textContent = showing ? "Ocultar" : "Mostrar";
  node.setAttribute("aria-label", showing ? "Ocultar contraseña" : "Mostrar contraseña");
  node.setAttribute("aria-pressed", String(showing));
}


function toggleMenu(node) {
  state.mobileOpen = !state.mobileOpen;
  state.menuTrigger = node;
  document.querySelector(".sidebar")?.classList.toggle("is-open", state.mobileOpen);
  node.setAttribute("aria-expanded", String(state.mobileOpen));

  if (!state.mobileOpen) return closeMobileMenu();
  const overlay = h("button", { class: "drawer-overlay", type: "button", "aria-label": "Cerrar menú", "data-action": "close-menu" });
  document.querySelector(".workspace")?.prepend(overlay);
  document.querySelector(".sidebar .nav-link")?.focus();
}


function selectRating(node) {
  const form = node.closest("form");
  const value = Number(node.dataset.value);
  form.elements.puntuacion.value = String(value);
  for (const star of form.querySelectorAll('[data-action="select-rating"]')) {
    const starValue = Number(star.dataset.value);
    star.textContent = starValue <= value ? "★" : "☆";
    star.setAttribute("aria-checked", String(starValue === value));
  }
}


function retryAssistant() {
  const form = document.querySelector('[data-action="ask-assistant"]');
  if (!form) return;
  form.elements.descripcion.value = state.assistantQuestion;
  form.requestSubmit();
}


async function reindex(node, action) {
  node.disabled = true;
  try {
    const result = dataOf(await articulosApi.reindexar(node.dataset.id));
    const summary = `Reindexación ${result?.estado ?? "SOLICITADA"}. Indexados: ${result?.resultado?.indexados ?? "—"}; omitidos: ${result?.resultado?.omitidos ?? "—"}; fallidos: ${result?.resultado?.fallidos ?? "—"}.`;
    if (action === "reindex-article") {
      state.reindexMessages[node.dataset.id] = summary;
      document.querySelector("[data-action-result]")?.replaceChildren(notice(summary, "success"));
    } else {
      showToast(summary, "success");
    }
  } catch (error) {
    showToast(errorMessage(error), "warning");
    setConnectionFrom(error);
  } finally {
    node.disabled = false;
  }
}

async function copyHash(node) {
  try {
    await navigator.clipboard.writeText(node.dataset.hash);
    showToast("Hash copiado.");
  } catch {
    showToast("No se pudo copiar el hash desde este navegador.", "warning");
  }
}
