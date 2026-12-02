import { apiRequest } from "./client.js";

export const asistenteApi = {
  consultar(datos) {
    return apiRequest("/asistente/consultar", {
      method: "POST",
      body: JSON.stringify(datos),
      timeout: 45_000,
    });
  },

  calificar(respuestaId, datos) {
    const ruta = `/respuestas/${encodeURIComponent(respuestaId)}/calificaciones`;
    return apiRequest(ruta, {
      method: "POST",
      body: JSON.stringify(datos),
    });
  },
};
