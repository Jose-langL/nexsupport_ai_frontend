import { apiRequest, queryString } from "./client.js";

function listar(recurso, filtros = {}) {
  const parametros = Object.assign({ page: 1, limit: 100 }, filtros);
  return apiRequest(`/${recurso}?${queryString(parametros)}`);
}

function crear(recurso, datos) {
  return apiRequest(`/${recurso}`, {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export const catalogosApi = {
  categorias(filtros) {
    return listar("categorias", filtros);
  },
  crearCategoria(datos) {
    return crear("categorias", datos);
  },
  usuarios(filtros) {
    return listar("usuarios", filtros);
  },
  crearUsuario(datos) {
    return crear("usuarios", datos);
  },
  areas(filtros) {
    return listar("areas", filtros);
  },
  crearArea(datos) {
    return crear("areas", datos);
  },
};

let categoriasCache = null;

/** Categorías como opciones de <select>; se cachean durante la sesión de la página. */
export async function opcionesCategorias() {
  if (!categoriasCache) {
    categoriasCache = catalogosApi.categorias()
      .then((body) => (Array.isArray(body?.data) ? body.data : []))
      .then((items) => items.map((item) => ({ value: String(item.id), label: item.nombre })))
      .catch((error) => {
        categoriasCache = null;
        throw error;
      });
  }
  return categoriasCache;
}

export function invalidarCategorias() {
  categoriasCache = null;
}
