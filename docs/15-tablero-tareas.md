# Trabajo del frontend

Estas tareas se organizaron en el tablero de NextSupport AI. Los números NSA son los identificadores del tablero; las ramas actuales se agrupan por área.

| Tarea | Trabajo | Rama |
|---|---|---|
| NSA-21 | Configuración y documentación inicial | `documentacion` |
| NSA-22 | Estructura de la app y conexión con la API | `funciones` |
| NSA-23 | Incidentes y base de conocimiento | `pantallas` |
| NSA-24 | Asistente RAG | `pantallas` |
| NSA-25 | Dashboard y analítica | `pantallas` |
| NSA-26 | Colección Postman y pruebas de API | `documentacion` |
| NSA-27 | Informe de pruebas y cierre | `documentacion` |

El trabajo integrado pasa por `dev` antes de llegar a `main`. Las ramas de área se mantienen para separar pantallas, documentación y funciones.

## Antes de cerrar un cambio

- Revisar que la pantalla muestre los estados que necesita: carga, datos, lista vacía o error.
- Mantener las llamadas al backend en `src/api/` y usar las rutas `/api/*`.
- Actualizar `docs/06-contrato-api.md` cuando cambie una petición o una respuesta.
- Anotar si una prueba quedó definida o si también se ejecutó contra el backend.

## Pendientes conocidos

El frontend todavía no tiene login real ni endpoints para administrar categorías, usuarios y áreas. Mientras falten, se usan catálogos temporales y modo demo; no se guardan cambios de administración.
