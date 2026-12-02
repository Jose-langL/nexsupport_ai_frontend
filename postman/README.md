# Pruebas de la API

La colección reúne 10 pruebas para los endpoints que usa el frontend. Están definidas en Postman; hay que ejecutarlas con el backend y sus datos de prueba para conocer el resultado.

## Archivos

| Archivo | Contenido |
|---|---|
| `NextSupport-API.postman_collection.json` | Peticiones y aserciones de las pruebas. |
| `NextSupport-Local.postman_environment.json` | URL e IDs del entorno local. |

## Ejecutarlas

1. Importa los dos archivos en Postman.
2. Selecciona **Next Support · Local**.
3. Levanta el backend en `http://localhost:3000` y carga los datos de prueba.
4. Ejecuta la colección en orden.

La variable `baseUrl` apunta a `http://localhost:3000/api`. Si cambian los IDs de los datos de prueba, actualízalos en el entorno.

## Qué cubre la colección

- Consultas al asistente con fuentes y sin resultados.
- Filtros de incidentes y datos de analítica.
- Activación de artículos y elegibilidad para RAG.
- Errores de validación y de incidente inexistente.
- Historial de consultas y calificaciones.

La lista de casos y sus dependencias está en [Pruebas del frontend](../docs/16-documento-pruebas-y-cierre.md). El formato esperado de cada endpoint está en el [contrato de API](../docs/06-contrato-api.md).
