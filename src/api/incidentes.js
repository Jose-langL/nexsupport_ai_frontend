import { apiRequest, queryString } from "./client.js";


export const incidentesApi = {
  listar: function (filters) {
    const values = Object.assign({ page: 1, limit: 20 }, filters);
    return apiRequest(`/incidentes?${queryString(values)}`);
  },
  obtener: function (id) {
    return apiRequest(`/incidentes/${encodeURIComponent(id)}`);
  },
  crear: function (body) {
    return apiRequest("/incidentes", { method: "POST", body: JSON.stringify(body) });
  },
  cambiarEstado: function (id, estado) {
    const body = JSON.stringify({ estado: estado });
    return apiRequest(`/incidentes/${encodeURIComponent(id)}/estado`, { method: "PATCH", body: body });
  },
  asistencias: function (id) {
    return apiRequest(`/incidentes/${encodeURIComponent(id)}/asistencias`);
  },
};
