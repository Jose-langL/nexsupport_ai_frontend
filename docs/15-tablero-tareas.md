# 15 · Tablero de tareas (Jira · Frontend)

> Espacio **NextSupport AI · Backlog**. Las tareas de la columna **Frontend** se
> agrupan por rama de Git para su revisión e integración en `main`.

## 1. Convención de ramas

| Tarea | Rama | Entregable principal |
|---|---|---|
| NSA-21 | `NSA-21-configurar-gitignore-ai_usage-y-tablero` | `.gitignore`, `AI_USAGE.md`, tablero |
| NSA-22 | `NSA-22-estructura-base-html-css-y-cliente-api` | `index.html`, `src/styles.css`, `src/api.js` |
| NSA-23 | `NSA-23-vistas-incidentes-y-base-de-conocimiento` | Vistas de incidentes y conocimiento |
| NSA-24 | `NSA-24-vista-asistente-rag` | Panel del asistente RAG |
| NSA-25 | `NSA-25-dashboard-analitico-interactivo` | Dashboard y analítica |
| NSA-26 | `NSA-26-coleccion-postman-y-10-pruebas-funcionales` | Colección Postman + 10 pruebas |
| NSA-27 | `NSA-27-documento-de-pruebas-y-cierre` | Documento de pruebas y cierre |

Cada rama parte de `main` con el nombre de la tarea. Se abre un PR por rama y se
fusiona al validar su criterio de aceptación.

## 2. Definición de terminado

Una tarea se considera lista cuando:

- Cumple el criterio de aceptación descrito en `docs/11-plan-de-trabajo.md`.
- Cubre los estados de carga, vacío, error y datos.
- Es operable con teclado y sin `innerHTML` con datos del usuario.
- No llama a `fetch` fuera de `src/api.js` ni consume servicios distintos de `/api/*`.
- Actualiza la documentación del contrato si cambia.
- Tiene su rama y su PR asociados a la tarea de Jira.

## 3. Dependencias y bloqueos

Estas tareas avanzan en modo demo mientras el backend resuelve las brechas de
`docs/13-bloqueos-backend.md`:

- Autenticación (`/api/auth/*`).
- Catálogos de categorías, usuarios y áreas.
- Reindexación y telemetría cuando n8n no está disponible.

Los bloqueos están señalados en la interfaz y no se simulan escrituras sobre
endpoints inexistentes.
