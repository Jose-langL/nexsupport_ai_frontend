
import { state } from "../core/state.js";
import { apiRequest } from "../api/client.js";
import { errorMessage } from "../api/errors.js";
import { showToast } from "./toast.js";


export function setConnection(online) {
  state.online = online;
  const banner = document.querySelector("#global-banner");
  if (banner) banner.hidden = online;
}


export function setConnectionFrom(error) {
  if (!error) return;
  if (error.status === 0 || error.code === "DB_NO_DISPONIBLE") {
    setConnection(false);
  }
}


export async function checkConnection() {
  try {
    await apiRequest("/health");
    setConnection(true);
    showToast("Conexión restablecida.");
  } catch (error) {
    setConnectionFrom(error);
    showToast(errorMessage(error), "error");
  }
}
