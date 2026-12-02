import { apiRequest, queryString } from "./client.js";


export const articulosApi = {
  listar: function (filters) {
    const values = Object.assign({ page: 1, limit: 20 }, filters);
    return apiRequest(`/articulos?${queryString(values)}`);
  },
  obtener: function (id) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}`);
  },
  crear: function (body) {
    return apiRequest("/articulos", { method: "POST", body: JSON.stringify(body) });
  },
  actualizar: function (id, body) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(body) });
  },
  cambiarEstado: function (id, body) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}/estado`, { method: "PATCH", body: JSON.stringify(body) });
  },
  
  reindexar: function (articuloId) {
    const body = { motivo: "manual" };
    if (articuloId) body.articuloId = articuloId;
    return apiRequest("/articulos/reindexar", {
      method: "POST",
      body: JSON.stringify(body),
      timeout: 60000,
    });
  },
};
