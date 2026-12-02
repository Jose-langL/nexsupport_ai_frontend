const MENSAJES = {
  RED_NO_DISPONIBLE: "No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.",
  DB_NO_DISPONIBLE: "El servicio no está disponible en este momento.",
  INCIDENTE_NO_ENCONTRADO: "No encontramos este incidente.",
  ARTICULO_NO_ENCONTRADO: "No encontramos este artículo.",
  ASISTENTE_NO_DISPONIBLE: "El asistente no está disponible. Inténtalo de nuevo.",
  ASISTENTE_ERROR: "El asistente registró un error. Puedes volver a consultar.",
  N8N_RESPUESTA_INVALIDA: "El asistente devolvió una respuesta inválida.",
  ASISTENTE_SIN_TEXTO: "El asistente no devolvió una solución.",
  N8N_TIMEOUT: "El asistente tardó demasiado. Inténtalo de nuevo.",
  REINDEXACION_FALLIDA: "Se guardó el artículo, pero no se pudo indexar.",
  TIEMPO_AGOTADO: "La solicitud tardó demasiado. Inténtalo de nuevo.",
  ERROR_INTERNO: "Ocurrió un error inesperado. Inténtalo de nuevo.",
  ACCESO_DENEGADO: "No tienes permisos para realizar esta operación.",
  USUARIO_NO_AUTORIZADO: "No puedes registrar acciones a nombre de otro usuario.",
  REGISTRO_DUPLICADO: "Ya existe un registro con esos datos.",
  DEMASIADAS_PETICIONES: "Hiciste demasiadas peticiones seguidas. Espera un minuto e inténtalo de nuevo.",
  DEMASIADOS_INTENTOS_LOGIN: "Demasiados intentos de inicio de sesión. Espera un minuto e inténtalo de nuevo.",
};

function primerErrorDeCampo(details) {
  const campos = details?.campos;
  if (!campos || typeof campos !== "object") return null;
  for (const mensajes of Object.values(campos)) {
    if (Array.isArray(mensajes) && mensajes.length) return mensajes[0];
  }
  return null;
}

export function errorMessage(error) {
  if (!error) return MENSAJES.ERROR_INTERNO;
  if (error.code === "VALIDACION_FALLIDA") {
    return primerErrorDeCampo(error.details) || error.message || MENSAJES.ERROR_INTERNO;
  }
  if (MENSAJES[error.code]) return MENSAJES[error.code];
  if (error.message) return error.message;
  return MENSAJES.ERROR_INTERNO;
}
