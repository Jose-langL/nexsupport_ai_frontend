# Colección Postman · pruebas funcionales

Colección con las **10 pruebas funcionales** del frontend (TF-01 a TF-10) descritas
en `docs/12-pruebas-y-calidad.md`. Todas las peticiones usan el contrato de
`docs/06-contrato-api.md` y solo consumen `/api/*`.

## Archivos

| Archivo | Uso |
|---|---|
| `NextSupport-API.postman_collection.json` | Colección con las peticiones y `pm.test` |
| `NextSupport-Local.postman_environment.json` | Entorno local (`baseUrl`, IDs de seed) |

## Cómo ejecutar

1. Importa ambos archivos en Postman.
2. Selecciona el entorno **Next Support · Local**.
3. Levanta el backend con datos de seed en `http://localhost:3000`.
4. Ejecuta la colección con el **Collection Runner** en orden.

`baseUrl` por defecto: `http://localhost:3000/api`.

## Pruebas incluidas

| ID | Prueba | Verifica |
|---|---|---|
| TF-01 | Consulta de conectividad | `RESPONDIDA` con fuentes y `respuestaId` |
| TF-02 | Error de aplicación | Fuentes con `titulo` y `similitud` entre 0 y 1 |
| TF-03 | Consulta sin cobertura | `SIN_RESULTADOS`, sin fuentes ni `respuestaId` |
| TF-04 | Filtro por categoría | Todos los incidentes son de la categoría filtrada |
| TF-05 | Tendencia semanal | Arreglo con `semana` y `total` numérico |
| TF-06 | Desactivar artículo | `elegibleRag` pasa a `false` |
| TF-07 | Descripción vacía | `400 VALIDACION_FALLIDA` |
| TF-08 | Error controlado | Sobre `error` estandarizado (`INCIDENTE_NO_ENCONTRADO`) |
| TF-09 | Historial de asistencias | Consultas con trazabilidad completa |
| TF-10 | Calificación | Persiste la puntuación y aparece en el historial |

> `TF-06b` es un request de limpieza que reactiva el artículo usado por TF-06.
> `TF-10` requiere que `TF-01` se haya ejecutado para obtener un `respuestaId` válido.
