import { apiRequest } from "./client.js";


export const asistenteApi = {
  consultar: function (body) {
    return apiRequest("/asistente/consultar", {
      method: "POST",
      body: JSON.stringify(body),
      timeout: 45000,
    });
  },
  calificar: function (respuestaId, body) {
    return apiRequest(`/respuestas/${encodeURIComponent(respuestaId)}/calificaciones`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
};
