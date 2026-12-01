# 01 · Requisitos del frontend

> **Fuente:** RF01–RF08, reglas RN-01..RN-12 y pruebas TF-01..TF-10 del backend.
> **Regla:** el frontend no redefine requisitos: los hace usables. Toda capacidad debe poder rastrearse a un RF y a un endpoint.

---

## 1. Requisitos funcionales

### 1.1 Matriz RF → capacidad → pantallas → endpoint

| RF | Capacidad del frontend | Pantallas | Endpoints |
|---|---|---|---|
| **RF01** Incidentes | Alta, listado filtrado, detalle, cambio de estado | F-04, F-05, F-06 | `POST/GET /api/incidentes`, `GET /api/incidentes/:id`, `PATCH /api/incidentes/:id/estado` |
| **RF02** Conocimiento | Listado, búsqueda, alta, edición, activar/verificar | F-10, F-11, F-12 | `POST/GET/PUT /api/articulos`, `PATCH /api/articulos/:id/estado` |
| **RF03** Indexación | Disparar reindexación y mostrar resultado | F-10, F-12 | `POST /api/articulos/reindexar` |
| **RF04** Búsqueda semántica | Consultar y mostrar fuentes con similitud | F-07 | `POST /api/asistente/consultar` |
| **RF05** Asistente RAG | Mostrar solución, pasos, fuentes y ausencia de resultados | F-07 | `POST /api/asistente/consultar` |
| **RF06** Analítica | KPIs, tendencia, distribución y RAG | F-03, F-13 | `GET /api/analitica/*` |
| **RF07** Dashboard | Tarjetas y gráficos con filtros, sin cálculo local | F-03 | `GET /api/analitica/dashboard` |
| **RF08** Historial y evaluación | Timeline de asistencias y calificación 1–5 | F-06 (F-08, F-09) | `GET /api/incidentes/:id/asistencias`, `POST /api/respuestas/:id/calificaciones` |
| **VAC-14** Autenticación | Login, sesión, perfil, guards | F-01, F-17 | ⚠️ Sin endpoint (bloqueo) |

### 1.2 Criterios de aceptación por requisito

#### RF01 · Incidentes

1. El listado acepta `fechaInicio`, `fechaFin`, `categoriaId`, `prioridad`, `estado`, `page`, `limit` y refleja el total del backend.
2. El alta exige título (5–200), descripción (10–5000), categoría, prioridad y usuario responsable; muestra errores por campo.
3. Un `400 CATEGORIA_INEXISTENTE` o `USUARIO_INEXISTENTE` se muestra dentro del formulario, sin perder lo escrito.
4. El detalle muestra categoría, usuario, prioridad, estado, fechas y tabs de asistencia.
5. `PATCH .../estado` actualiza la UI y refleja `fechaResolucion` (se llena al resolver/cerrar, se limpia al reabrir).
6. Un `404 INCIDENTE_NO_ENCONTRADO` muestra estado "no encontrado" dentro de la página, no la 404 global.

#### RF02 · Conocimiento

1. `soloElegibles=true` solo devuelve artículos con `activo && verificado`; el toggle es visible y persistente en la URL.
2. La búsqueda usa `busqueda` (título, problema, síntomas) y se puede limpiar.
3. El alta/edición envía los 5 campos y muestra el `contenidoHash` resultante como dato informativo.
4. Los switches `activo` y `verificado` se envían por separado y actualizan `elegibleRag`.
5. Un artículo no elegible muestra un aviso claro: "no se usará como fuente".
6. No existe botón de borrado; se usa `activo=false`.

#### RF03 · Reindexación

1. `POST /api/articulos/reindexar` se puede lanzar global o por artículo.
2. La UI muestra `SOLICITADA` y el resumen `indexados/omitidos/fallidos`.
3. Un `502 REINDEXACION_FALLIDA` no bloquea la pantalla: avisa que el artículo quedó guardado pero sin indexar.

#### RF04 / RF05 · Asistente

1. La consulta envía `{ incidenteId, descripcion }`; una descripción vacía no dispara la petición.
2. `RESPONDIDA`: muestra solución sugerida, pasos numerados y tarjetas de fuentes con título y similitud.
3. `SIN_RESULTADOS`: mensaje informativo, **no** error; no se ofrece calificar.
4. `ERROR` / 502 / 504: panel de error con Reintentar; se explica que la consulta quedó registrada como error.
5. Las fuentes enlazan al detalle del artículo (F-12).
6. Nunca se muestra texto generado que no venga del backend.

#### RF06 / RF07 · Analítica y dashboard

1. Cada tarjeta consume `/api/analitica/*`; el frontend no recalcula porcentajes ni promedios.
2. Los filtros de fecha, categoría y prioridad se aplican a todas las tarjetas.
3. Los periodos sin datos se muestran como cero o como "sin datos", según lo que devuelva el backend, sin inventar puntos.
4. El dashboard nunca llama a n8n, Qdrant ni Gemini (V-01).
5. Los gráficos tienen alternativa textual accesible (tabla o resumen `aria`).

#### RF08 · Historial y evaluación

1. El historial muestra pregunta, fecha, estado, respuesta, fuentes y calificaciones.
2. La calificación acepta entero 1–5 y comentario opcional (máx. 500).
3. Una puntuación inválida se bloquea en cliente y, si llega al backend, se muestra `400`.
4. Si el usuario ya calificó, el formulario precarga su valor y el envío actualiza (upsert).
5. Sin sesión, la calificación queda deshabilitada con explicación (hasta que exista auth).

---

## 2. Requisitos no funcionales

| ID | Requisito | Criterio verificable |
|---|---|---|
| RNF-FE-01 | **Accesibilidad AA** | Navegación por teclado, foco visible, contraste 4.5:1, `aria-live` en toasts y errores. |
| RNF-FE-02 | **Responsive** | Operativo en 360 px, 768 px, 1024 px y 1440 px. |
| RNF-FE-03 | **Rendimiento** | LCP < 2.5 s en 3G rápida; bundle inicial < 250 KB gzip sin Chart.js diferido. |
| RNF-FE-04 | **Seguridad** | Solo `/api/*`; sin secretos; sin `innerHTML` con datos del usuario. |
| RNF-FE-05 | **Errores controlados** | Todo error tiene mensaje, código y acción de recuperación. |
| RNF-FE-06 | **Paginación** | Listados siempre paginados; `limit` máximo 100. |
| RNF-FE-07 | **Fechas** | ISO en red, formato local en pantalla, `fechaFin` inclusiva. |
| RNF-FE-08 | **Trazabilidad** | La UI muestra `consultaId`, `respuestaId` y estado en el historial. |
| RNF-FE-09 | **Sin cifras locales** | Prohibido calcular KPIs en el cliente. |
| RNF-FE-10 | **Compatibilidad** | Últimas 2 versiones de Chrome, Edge y Firefox. |
| RNF-FE-11 | **Idioma** | Español neutro; fechas y números con `Intl`. |
| RNF-FE-12 | **Mantenibilidad** | Una feature no importa de otra; componentes compartidos en `components/`. |

---

## 3. Reglas de negocio visibles en la UI

| Regla | Efecto en pantalla |
|---|---|
| RN-02 / RN-12 | Un artículo inactivo o no verificado se marca "no elegible" y no se ofrece como fuente. |
| RN-03 | Los 4 estados de consulta se muestran con color y texto distinto. |
| RN-05 | No se permite fecha de resolución manual; la calcula el backend. |
| RN-07 | Calificación entera 1–5; el comentario es opcional. |
| RN-11 | Listados con `limit` máximo 100; el selector no ofrece más. |
| RN-01 | Descripción vacía no dispara la consulta. |

---

## 4. Matriz de trazabilidad pantalla ↔ requisito

| Pantalla | RF | RNF |
|---|---|---|
| F-01 Login | VAC-14 | RNF-FE-04, 05 |
| F-03 Dashboard | RF06, RF07 | RNF-FE-01, 03, 09 |
| F-04 Listado incidentes | RF01 | RNF-FE-05, 06, 07 |
| F-05 Alta incidente | RF01 | RNF-FE-01, 05 |
| F-06 Detalle incidente | RF01, RF08 | RNF-FE-05, 08 |
| F-07 Asistente | RF04, RF05 | RNF-FE-01, 05 |
| F-08 Historial | RF08 | RNF-FE-08 |
| F-09 Calificación | RF08 | RNF-FE-01, 05 |
| F-10 Conocimiento listado | RF02 | RNF-FE-06 |
| F-11 Artículo alta/edición | RF02, RF03 | RNF-FE-01, 05 |
| F-12 Artículo detalle | RF02, RF03 | RNF-FE-05 |
| F-13 Analítica | RF06 | RNF-FE-01, 03, 09 |
| F-14..F-16 Admin | Soportes de RF01/RF02 | RNF-FE-01, 05 |
| F-17 Perfil | VAC-14 | RNF-FE-05 |
| F-18/F-19/F-20 | Transversal | RNF-FE-01, 05 |

---

## 5. Fuera de alcance verificable

- Login real: no hay endpoint. La pantalla existe, el flujo queda simulado hasta el bloqueo B-01.
- Catálogos: sin endpoint, los selects usan datos temporales marcados como tal.
- Similares: sin endpoint, la pestaña no se implementa en el MVP.
- Estado de indexación: no hay campo expuesto; se muestra solo el resultado de la reindexación.
