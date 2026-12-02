# 16 · Documento de pruebas y cierre

| Campo | Valor |
|---|---|
| Proyecto | Next Support · Frontend |
| Versión | 1.0.0 |
| Fecha | 2026-12-01 |
| Alcance | Interfaz web (HTML, CSS y JavaScript ESM con Vite) |
| Responsable | Equipo Frontend |

---

## 1. Objetivo

Registrar el estado de entrega del frontend, la estrategia y evidencia de pruebas,
y formalizar el cierre de las tareas **NSA-21 a NSA-27** del tablero de Jira
(ver `docs/15-tablero-tareas.md`).

## 2. Entregables por tarea

| Tarea | Entregable | Rama | Estado |
|---|---|---|---|
| NSA-21 | `.gitignore`, `AI_USAGE.md`, tablero de tareas | `NSA-21-…` | ✅ Entregado |
| NSA-22 | Estructura HTML/CSS y cliente `src/api.js` centralizado | `NSA-22-…` | ✅ Entregado |
| NSA-23 | Vistas de incidentes y base de conocimiento | `NSA-23-…` | ✅ Entregado |
| NSA-24 | Vista del asistente RAG (consulta, fuentes, historial, calificación) | `NSA-24-…` | ✅ Entregado |
| NSA-25 | Dashboard y analítica interactiva con filtros | `NSA-25-…` | ✅ Entregado |
| NSA-26 | Colección Postman y 10 pruebas funcionales | `NSA-26-…` | ✅ Entregado |
| NSA-27 | Documento de pruebas y cierre | `NSA-27-…` | ✅ Entregado |

Cada entrega vive en su rama con el nombre de la tarea y se integra a `main`
mediante pull request revisado.

## 3. Entorno de pruebas

| Elemento | Valor |
|---|---|
| Node.js | 26.x |
| Build | Vite 5 (`npm run build`) |
| Navegador objetivo | Chromium, Firefox y Safari recientes |
| Backend | `http://localhost:3000/api` (proxy Vite `/api`) |
| Datos | Seed del backend |
| Colección API | `postman/NextSupport-API.postman_collection.json` |

Prerrequisitos para pruebas funcionales: backend en ejecución, seed cargado y
entorno `postman/NextSupport-Local.postman_environment.json` importado.

## 4. Estrategia de pruebas

| Nivel | Herramienta | Cobertura |
|---|---|---|
| Build | Vite | Compilación y empaquetado de producción |
| Funcional API | Postman (10 pruebas) | Contrato `/api/*` y efectos de negocio |
| E2E (planificado) | Playwright | Flujos críticos de interfaz |
| Accesibilidad (planificado) | axe-core + manual | Teclado, foco, contraste, ARIA |
| Rendimiento (planificado) | Lighthouse | LCP, CLS, peso del bundle |

## 5. Resultados de las 10 pruebas funcionales

Las pruebas están automatizadas como requests de Postman con aserciones
`pm.test`. Se marcan como **Definida** cuando la aserción existe y como
**Ejecutada** cuando se corrió contra el backend real. En este entorno no hay
backend disponible, por lo que no se registran aprobaciones inventadas.

| ID | Endpoint | Criterio | Aserción | Estado |
|---|---|---|---|---|
| TF-01 | `POST /asistente/consultar` | `RESPONDIDA` con fuentes | 200, estado, fuentes, `respuestaId` | Definida |
| TF-02 | `POST /asistente/consultar` | Cita el artículo correcto | fuentes con `titulo` y `similitud` 0–1 | Definida |
| TF-03 | `POST /asistente/consultar` | Sin cobertura | `SIN_RESULTADOS`, sin fuentes ni `respuestaId` | Definida |
| TF-04 | `GET /incidentes` | Filtro por categoría | todas las filas de la categoría, paginación | Definida |
| TF-05 | `GET /analitica/tendencia-semanal` | Tendencia del dashboard | arreglo con `semana` y `total` | Definida |
| TF-06 | `PATCH /articulos/:id/estado` | Desactivar saca de RAG | `elegibleRag = false` | Definida |
| TF-07 | `POST /asistente/consultar` | Descripción vacía | `400 VALIDACION_FALLIDA` | Definida |
| TF-08 | `GET /incidentes/:id` | Error controlado | sobre `error` con `INCIDENTE_NO_ENCONTRADO` | Definida |
| TF-09 | `GET /incidentes/:id/asistencias` | Historial trazable | cada consulta con `consultaId`, `fecha`, `estado`, `respuesta` | Definida |
| TF-10 | `POST /respuestas/:id/calificaciones` | Calificación persiste | puntuación guardada y visible en historial | Definida |

> `TF-06b` reactiva el artículo para no alterar el seed. `TF-10` depende de `TF-01`.

## 6. Evidencia de build

Ejecución de `npm run build` en verde:

| Artefacto | Tamaño | Gzip |
|---|---|---|
| `dist/index.html` | 0.70 kB | 0.41 kB |
| `dist/assets/index-*.css` | 24.88 kB | 5.75 kB |
| `dist/assets/index-*.js` | 58.84 kB | 18.14 kB |

El bundle inicial queda holgadamente por debajo del objetivo de 250 kB gzip y no
incluye claves ni URLs de n8n, Qdrant o Gemini.

## 7. Matriz de estados cubiertos

| Pantalla | Carga | Vacío | Error | Éxito |
|---|---|---|---|---|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Incidentes · listado | ✅ | ✅ | ✅ | ✅ |
| Incidente · detalle | ✅ | ✅ | ✅ | ✅ |
| Asistente RAG | ✅ | ✅ | ✅ | ✅ |
| Historial | ✅ | ✅ | ✅ | ✅ |
| Conocimiento | ✅ | ✅ | ✅ | ✅ |
| Artículo · detalle | ✅ | ✅ | ✅ | ✅ |
| Analítica | ✅ | ✅ | ✅ | ✅ |
| 403 / 404 | — | — | — | ✅ |

## 8. Bloqueos y riesgos

| Bloqueo | Impacto | Mitigación |
|---|---|---|
| Sin endpoints de autenticación | Login real no ejecutable | Sesión demo identificada; guardas visuales |
| Sin catálogos (`/categorias`, `/usuarios`, `/areas`) | Alta de incidentes con IDs temporales | Avisos en formulario; admin sin escrituras |
| Backend no disponible en este entorno | TF-01 a TF-10 no ejecutadas aquí | Colección lista para correr contra backend |
| n8n inestable | Asistente puede fallar | Estados `ERROR` con reintento |

## 9. Checklist de cierre

- [x] Tareas NSA-21 a NSA-27 con rama y entregable.
- [x] Build de producción en verde.
- [x] Cliente HTTP centralizado en `src/api.js` y solo `/api/*`.
- [x] Estados de carga, vacío, error y éxito en pantallas principales.
- [x] Navegación con teclado y foco visible en componentes clave.
- [x] Sin `innerHTML` con datos del usuario.
- [x] Sin secretos ni credenciales en el repositorio.
- [x] Colección Postman con las 10 pruebas funcionales.
- [ ] Ejecución de TF-01 a TF-10 contra backend real (depende del backend).
- [ ] Suite E2E Playwright (planificada en `docs/12-pruebas-y-calidad.md`).

## 10. Conclusión

El frontend queda **entregado y compilable**, con su documentación, cliente de API
centralizado, vistas de incidentes, conocimiento, asistente RAG y analítica, más la
colección de pruebas funcionales y este documento de cierre. Las pruebas que
requieren backend se ejecutarán cuando el entorno esté disponible; el estado de
cada una queda registrado sin declarar resultados no verificados.
