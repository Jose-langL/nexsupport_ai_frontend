# 11 · Plan de trabajo

> **Unidad de estimación:** horas de una persona con experiencia media.
> **Regla:** ninguna tarea se cierra sin criterio de aceptación verificado.
> **Dependencia externa:** las tareas marcadas con ⚠️ requieren backend nuevo.

---

## 1. Fases

| Fase | Objetivo | Entregable |
|---|---|---|
| 0 | Base técnica | Proyecto Vite, tokens, cliente API, router, AppShell |
| 1 | Acceso y navegación | Login, guards, 403, 404, perfil |
| 2 | Incidentes | Listado, alta, detalle, cambio de estado |
| 3 | Asistente | Consulta, fuentes, historial, calificación |
| 4 | Conocimiento | Listado, alta/edición, estado, reindexación |
| 5 | Analítica | Dashboard y reportes |
| 6 | Administración | Categorías, usuarios, áreas |
| 7 | Calidad y entrega | Pruebas, a11y, rendimiento, despliegue |

---

## 2. Tareas

### Fase 0 · Base

| ID | Tarea | Archivos | Criterio de aceptación | Horas | Depende |
|---|---|---|---|---|---|
| FE-00-01 | Inicializar Vite + ESM + ESLint/Prettier | `package.json`, `vite.config.js`, `.env.example` | `npm run dev` levanta y el proxy `/api` responde `health` | 2 | — |
| FE-00-02 | Tokens y estilos base | `styles/tokens.css`, `base.css` | Colores, tipografía y espaciado aplicados en una página demo | 3 | 01 |
| FE-00-03 | Cliente HTTP y `ApiError` | `api/client.js`, `api/errors.js` | 200 devuelve `data`; 400 lanza `ApiError` con `code`; timeout controlado | 4 | 01 |
| FE-00-04 | Router con History API y guards | `router/*` | Navegación, params, `popstate`, redirect y 404 funcionan | 5 | 01 |
| FE-00-05 | AppShell + topbar + sidebar | `components/layout/*` | Sidebar activo, drawer móvil y logout visibles | 5 | 02, 04 |
| FE-00-06 | Stores de sesión, filtros y toasts | `stores/*` | Sesión persiste en `sessionStorage`; filtros viven en URL; toasts encolan | 3 | 03 |
| FE-00-07 | Utilidades de fechas, formato y query | `utils/*` | Pruebas unitarias en verde | 3 | 01 |
| FE-00-08 | Componentes UI base | `components/ui/*` | Button, Input, Select, Textarea, Switch, Badge, Modal, Tabs con teclado | 6 | 02 |
| FE-00-09 | Estados globales | `components/data/*` | EmptyState, ErrorState, Skeleton y banner sin conexión | 3 | 08 |

**Total fase 0:** ~34 h.

### Fase 1 · Acceso y navegación

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-01-01 | Pantalla de login | `features/auth/login.page.js` | Validación, error genérico, loading, redirect | 4 | 03, 08 |
| FE-01-02 | Adaptador de auth (mock) ⚠️ | `api/auth.api.js` | Interfaz lista; se cambia el mock cuando exista endpoint | 2 | 03 |
| FE-01-03 | Guards de sesión y rol | `router/guards.js` | Ruta privada sin sesión → login con `redirect`; rol → 403 | 2 | 04, 06 |
| FE-01-04 | Pantallas 403 y 404 | `features/system/*` | Catch-all y permiso denegado | 2 | 05 |
| FE-01-05 | Perfil | `features/perfil/perfil.page.js` | Muestra nombre, correo, rol, área y logout | 2 | 05 ⚠️ |
| FE-01-06 | Recuperar contraseña (opcional) | `features/auth/recuperar-password.page.js` | Mensaje genérico; oculta si no hay endpoint | 2 | 01 ⚠️ |

### Fase 2 · Incidentes

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-02-01 | API de incidentes | `api/incidentes.api.js` | Listar, obtener, crear, cambiar estado, asistencias | 3 | 03 |
| FE-02-02 | Filtros compartidos | `components/data/filters-bar.js` | Sincroniza URL; valida rango; limpia | 4 | 06, 08 |
| FE-02-03 | Listado con paginación | `features/incidentes/list/*` | 4 estados, total, página, teclado | 6 | 02, 09 |
| FE-02-04 | Alta de incidente | `features/incidentes/form/*` | Validación inline, errores de catálogo, redirect | 6 | 02, 08 ⚠️ |
| FE-02-05 | Detalle y resumen | `features/incidentes/detail/incidente-summary.js` | 404 de recurso, fechas, badges | 4 | 01, 08 |
| FE-02-06 | Cambio de estado | `features/incidentes/detail/incidente-estado.js` | PATCH, confirmación al cerrar, reversión ante error | 3 | 05 |
| FE-02-07 | Tabs del detalle | `features/incidentes/detail/incidente-tabs.js` | Pestaña en URL, recargable | 3 | 05 |

### Fase 3 · Asistente

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-03-01 | API del asistente | `api/asistente.api.js` | Consultar y calificar con timeout 45 s | 2 | 03 |
| FE-03-02 | Panel de consulta | `features/asistente/asistente-panel.js` | 4 estados, sin envío vacío, reintento | 6 | 08, 09 |
| FE-03-03 | Fuentes | `features/asistente/asistente-fuentes.js` | Orden por similitud, enlace a artículo, % correcto | 3 | 02 |
| FE-03-04 | Historial | `features/asistente/asistente-historial.js` | Timeline, estados, `respuesta:null`, trazabilidad | 5 | 01, 09 |
| FE-03-05 | Calificación | `features/asistente/calificacion-panel.js` | 1–5 con teclado, comentario 500, upsert | 4 | 08 |
| FE-03-06 | Integración en detalle | `incidente-tabs.js` | Asistente + historial comparten incidente | 3 | 02, 04 |

### Fase 4 · Conocimiento

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-04-01 | API de artículos | `api/articulos.api.js` | CRUD, estado, reindexar | 3 | 03 |
| FE-04-02 | Listado y búsqueda | `features/conocimiento/list/*` | `soloElegibles`, búsqueda, badges | 5 | 02, 09 |
| FE-04-03 | Alta/edición | `features/conocimiento/form/*` | 5 campos, switches, resultado de reindexación | 6 | 08 ⚠️ autor |
| FE-04-04 | Detalle y estado | `features/conocimiento/detail/*` | Badges, switches, aviso RN-12 | 4 | 02 |
| FE-04-05 | Reindexación | `features/conocimiento/detail/reindex-panel.js` | Global y por artículo, `fallida` no bloquea | 3 | 01 |

### Fase 5 · Analítica

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-05-01 | API analítica | `api/analitica.api.js` | 6 endpoints con filtros | 2 | 03 |
| FE-05-02 | KPIs | `features/dashboard/kpi-cards.js` | Sin cálculo local, skeletons | 3 | 08 |
| FE-05-03 | Gráficos | `features/dashboard/dashboard.charts.js`, `components/charts/*` | 4 tipos, tabla accesible, carga diferida | 8 | 02 |
| FE-05-04 | Dashboard completo | `features/dashboard/dashboard.page.js` | Una petición, filtros, 4 estados | 4 | 02, 03 |
| FE-05-05 | Reportes | `features/analitica/analitica.page.js` | 5 secciones, tablas accesibles | 5 | 01 |

### Fase 6 · Administración

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-06-01 | Categorías ⚠️ | `features/administracion/categorias.page.js` | Tabla + alta; modo maqueta si no hay endpoint | 4 | 09 |
| FE-06-02 | Usuarios ⚠️ | `features/administracion/usuarios.page.js` | Rol, área, activo; nunca password | 5 | 09 |
| FE-06-03 | Áreas ⚠️ | `features/administracion/areas.page.js` | Tabla + activo | 3 | 09 |

### Fase 7 · Calidad y entrega

| ID | Tarea | Archivos | Criterio | Horas | Depende |
|---|---|---|---|---|---|
| FE-07-01 | Unitarias | `tests/unit/*` | Cobertura ≥ 70 % en `api/`, `utils/` | 5 | todas |
| FE-07-02 | E2E | `tests/e2e/*` | Flujos críticos en verde | 8 | todas |
| FE-07-03 | Auditoría a11y | — | Sin violaciones críticas (axe + teclado) | 4 | todas |
| FE-07-04 | Rendimiento | — | LCP < 2.5 s; bundle inicial < 250 KB | 4 | todas |
| FE-07-05 | Evidencias | `docs/evidencias/` (en backend) | Capturas de TF y V-01 | 3 | todas |
| FE-07-06 | Despliegue | `Dockerfile`, `nginx.conf` | Estático + proxy `/api` | 4 | todas |

**Total estimado:** ~190 h.

---

## 3. Orden crítico

```text
FE-00-01 → 02 → 03 → 04 → 05 → 08
                      └→ 06 → 07 → 09
FE-01-01 → 03 → 04
FE-02-01 → 02 → 03 → 04 → 05 → 06
FE-03-01 → 02 → 03 → 04 → 05 → 06
FE-04-01 → 02 → 03 → 04 → 05
FE-05-01 → 02 → 03 → 04 → 05
FE-06-01..03 (cuando exista backend)
FE-07-01..06
```

---

## 4. Definition of Done

Una tarea está hecha cuando:

- [ ] Cumple su criterio de aceptación.
- [ ] Implementa loading, empty, error y data.
- [ ] Es operable con teclado.
- [ ] Tiene prueba unitaria o E2E.
- [ ] No usa `innerHTML` con datos del usuario.
- [ ] No llama a `fetch` fuera de `api/`.
- [ ] No introduce cálculos de KPI en cliente.
- [ ] Pasa ESLint y Prettier.
- [ ] Actualiza la documentación si cambia el contrato.
- [ ] Fue revisada por otra persona.

---

## 5. Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Auth no llega a tiempo | Alta | Login y calificación parciales | Adaptador mock + banda de aviso |
| Catálogos no llegan | Alta | Alta de incidentes limitada | Datos temporales marcados |
| n8n inestable | Media | Asistente con errores | Estados `ERROR` claros y reintento |
| Cambio de contrato | Media | Retrabajo | Cliente centralizado y DTOs |
| Falta de tiempo para a11y | Media | Deuda | Checklist por componente desde fase 0 |
