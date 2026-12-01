import { apiRequest, queryString } from "./client.js";

export const articulosApi = {
  listar(filtros) {
    const parametros = Object.assign({ page: 1, limit: 20 }, filtros);
    return apiRequest(`/articulos?${queryString(parametros)}`);
  },

  obtener(id) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}`);
  },

  crear(datos) {
    return apiRequest("/articulos", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  },

  actualizar(id, datos) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(datos),
    });
  },

  cambiarEstado(id, datos) {
    return apiRequest(`/articulos/${encodeURIComponent(id)}/estado`, {
      method: "PATCH",
      body: JSON.stringify(datos),
    });
  },

  reindexar(articuloId) {
    const datos = { motivo: "manual" };
    if (articuloId) datos.articuloId = articuloId;

    return apiRequest("/articulos/reindexar", {
      method: "POST",
      body: JSON.stringify(datos),
      timeout: 60_000,
    });
  },
};
