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
  const actionElement = event.target.closest("[data-action]");
  if (!actionElement || actionElement.matches("form")) return;

  const action = actionElement.dataset.action;
  switch (action) {
    case "logout":
      logout();
      break;
    case "demo-login":
      demoLogin();
      break;
    case "dismiss-toast":
      dismissToast();
      break;
    case "go-back":
      goBack();
      break;
    case "refresh-page":
      refreshRoute();
      break;
    case "check-connection":
      await checkConnection();
      break;
    case "toggle-theme":
      toggleTheme();
      break;
    case "toggle-password":
      togglePassword(actionElement);
      break;
    case "toggle-menu":
      toggleMenu(actionElement);
      break;
    case "close-menu":
      closeMobileMenu();
      break;
    case "open-rating":
      openRating(actionElement.dataset.responseId, {
        score: actionElement.dataset.score ? Number(actionElement.dataset.score) : null,
        comment: actionElement.dataset.comment ?? "",
      });
      break;
    case "close-dialog":
      closeDialog(actionElement);
      break;
    case "select-rating":
      selectRating(actionElement);
      break;
    case "retry-assistant":
      retryAssistant();
      break;
    case "reindex-all":
    case "reindex-article":
      await reindexArticle(actionElement, action);
      break;
    case "copy-hash":
      await copyHash(actionElement);
      break;
    default:
      break;
  }
}

function logout() {
  saveSession(null);
  state.assistantResult = null;
  navigate("/login", { replace: true });
}

function demoLogin() {
  const role = document.querySelector("[name=demoRole]")?.value ?? "USUARIO";
  let user;

  if (role === "ADMINISTRADOR") {
    user = {
      id: 1,
      nombre: "Ana Morales",
      correo: "ana.morales@example.com",
      rol: role,
      activo: true,
      area: { id: 1, nombre: "TI" },
    };
  } else {
    user = {
      id: 2,
      nombre: "Luis Ramírez",
      correo: "luis.ramirez@example.com",
      rol: role,
      activo: true,
      area: { id: 2, nombre: "Soporte" },
    };
  }

  saveSession({ usuario: user, demo: true });
  navigate(redirectTarget(), { replace: true });
}

function goBack() {
  if (history.length > 1) {
    history.back();
  } else {
    navigate("/dashboard");
  }
}

function togglePassword(button) {
  const input = document.querySelector('[name="password"]');
  if (!input) return;

  const isShowing = input.type === "password";
  input.type = isShowing ? "text" : "password";
  button.textContent = isShowing ? "Ocultar" : "Mostrar";
  button.setAttribute("aria-label", isShowing ? "Ocultar contraseña" : "Mostrar contraseña");
  button.setAttribute("aria-pressed", String(isShowing));
}

function toggleMenu(button) {
  state.mobileOpen = !state.mobileOpen;
  state.menuTrigger = button;

  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.classList.toggle("is-open", state.mobileOpen);
  button.setAttribute("aria-expanded", String(state.mobileOpen));

  if (!state.mobileOpen) {
    closeMobileMenu();
    return;
  }

  const overlay = h("button", {
    class: "drawer-overlay",
    type: "button",
    "aria-label": "Cerrar menú",
    "data-action": "close-menu",
  });
  document.querySelector(".workspace")?.prepend(overlay);
  document.querySelector(".sidebar .nav-link")?.focus();
}

function closeDialog(button) {
  const dialog = button.closest("dialog");
  if (dialog) dialog.close();
}

function selectRating(button) {
  const form = button.closest("form");
  const selectedValue = Number(button.dataset.value);
  form.elements.puntuacion.value = String(selectedValue);

  const stars = form.querySelectorAll('[data-action="select-rating"]');
  for (const star of stars) {
    const starValue = Number(star.dataset.value);
    star.textContent = starValue <= selectedValue ? "★" : "☆";
    star.setAttribute("aria-checked", String(starValue === selectedValue));
  }
}

function retryAssistant() {
  const form = document.querySelector('[data-action="ask-assistant"]');
  if (!form) return;

  form.elements.descripcion.value = state.assistantQuestion;
  form.requestSubmit();
}

async function reindexArticle(button, action) {
  button.disabled = true;

  try {
    const response = await articulosApi.reindexar(button.dataset.id);
    const result = dataOf(response);
    const summary = `Reindexación ${result?.estado ?? "SOLICITADA"}. Indexados: ${result?.resultado?.indexados ?? "—"}; omitidos: ${result?.resultado?.omitidos ?? "—"}; fallidos: ${result?.resultado?.fallidos ?? "—"}.`;

    if (action === "reindex-article") {
      state.reindexMessages[button.dataset.id] = summary;
      document.querySelector("[data-action-result]")?.replaceChildren(notice(summary, "success"));
    } else {
      showToast(summary, "success");
    }
  } catch (error) {
    showToast(errorMessage(error), "warning");
    setConnectionFrom(error);
  } finally {
    button.disabled = false;
  }
}

async function copyHash(button) {
  try {
    await navigator.clipboard.writeText(button.dataset.hash);
    showToast("Hash copiado.");
  } catch {
    showToast("No se pudo copiar el hash desde este navegador.", "warning");
  }
}
