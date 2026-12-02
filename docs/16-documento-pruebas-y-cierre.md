# Pruebas del frontend

Este documento deja claro qué pruebas están preparadas y cuáles falta correr. Tener una petición en Postman no significa que ya haya pasado: para eso se necesita el backend con datos de prueba.

## Estado

| Parte | Estado |
|---|---|
| Compilación con Vite | Se ejecuta con `npm run build`; no la verifiqué en esta edición de la documentación. |
| Pruebas de API | Hay 10 casos definidos en la colección de Postman. Falta ejecutarlos contra el backend. |
| Pruebas de interfaz con Playwright | No están implementadas. |
| Pruebas de accesibilidad automatizadas | No están implementadas. |

## Casos incluidos en Postman

| ID | Qué se comprueba |
|---|---|
| TF-01 | El asistente responde y devuelve fuentes. |
| TF-02 | Una consulta sobre un error de aplicación cita el artículo correcto y devuelve una similitud entre 0 y 1. |
| TF-03 | Una consulta sin resultados devuelve `SIN_RESULTADOS` y no incluye fuentes. |
| TF-04 | El filtro por categoría devuelve incidentes de esa categoría. |
| TF-05 | La tendencia semanal devuelve semanas y cantidades. |
| TF-06 | Al desactivar un artículo, deja de ser elegible para RAG. |
| TF-07 | Una descripción vacía devuelve un error de validación. |
| TF-08 | Un incidente inexistente devuelve `INCIDENTE_NO_ENCONTRADO`. |
| TF-09 | El historial incluye la consulta, su fecha, estado y respuesta. |
| TF-10 | La calificación se guarda y aparece en el historial. |

TF-06b vuelve a activar el artículo que usa TF-06. TF-10 necesita un `respuestaId` obtenido al ejecutar TF-01.

## Para ejecutar las pruebas de API

1. Inicia el backend en `http://localhost:3000` y carga sus datos de prueba.
2. Importa `postman/NextSupport-API.postman_collection.json` y `postman/NextSupport-Local.postman_environment.json` en Postman.
3. Selecciona el entorno **Next Support · Local**.
4. Ejecuta la colección en orden.

La base de la API es `http://localhost:3000/api`. Si los datos iniciales del backend cambian, revisa los IDs del entorno de Postman.

## Límites actuales

El login real y los catálogos de categorías, usuarios y áreas dependen de endpoints que el backend todavía no ofrece. Las pruebas que dependen de esos datos no se pueden dar por ejecutadas hasta tener el backend y su seed disponibles.
