import { apiRequest, queryString } from "./client.js";


export const analiticaApi = {
  dashboard: (filters) => apiRequest(`/analitica/dashboard?${queryString(filters)}`),
  resumen: (filters) => apiRequest(`/analitica/resumen?${queryString(filters)}`),
  tendencia: (filters) => apiRequest(`/analitica/tendencia-semanal?${queryString(filters)}`),
  categorias: (filters) => apiRequest(`/analitica/por-categoria?${queryString(filters)}`),
  rag: (filters) => apiRequest(`/analitica/rag?${queryString(filters)}`),
  calificaciones: (filters) => apiRequest(`/analitica/calificaciones?${queryString(filters)}`),
};
