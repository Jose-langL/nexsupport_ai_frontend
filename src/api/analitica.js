import { apiRequest, queryString } from "./client.js";

function obtenerRuta(nombre, filtros) {
  return apiRequest(`/analitica/${nombre}?${queryString(filtros)}`);
}

export const analiticaApi = {
  dashboard(filtros) {
    return obtenerRuta("dashboard", filtros);
  },

  resumen(filtros) {
    return obtenerRuta("resumen", filtros);
  },

  tendencia(filtros) {
    return obtenerRuta("tendencia-semanal", filtros);
  },

  categorias(filtros) {
    return obtenerRuta("por-categoria", filtros);
  },

  rag(filtros) {
    return obtenerRuta("rag", filtros);
  },

  calificaciones(filtros) {
    return obtenerRuta("calificaciones", filtros);
  },
};
