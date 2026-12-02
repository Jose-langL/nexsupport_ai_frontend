import { apiRequest, queryString } from "./client.js";

export const incidentesApi = {
  listar(filtros) {
    const parametros = Object.assign({ page: 1, limit: 20 }, filtros);
    return apiRequest(`/incidentes?${queryString(parametros)}`);
  },

  obtener(id) {
    return apiRequest(`/incidentes/${encodeURIComponent(id)}`);
  },

  crear(datos) {
    return apiRequest("/incidentes", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  },

  cambiarEstado(id, estado) {
    const datos = JSON.stringify({ estado });
    return apiRequest(`/incidentes/${encodeURIComponent(id)}/estado`, {
      method: "PATCH",
      body: datos,
    });
  },

  asistencias(id) {
    return apiRequest(`/incidentes/${encodeURIComponent(id)}/asistencias`);
  },
};
