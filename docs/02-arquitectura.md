# 02 · Arquitectura del frontend

> **Objetivo:** una SPA pequeña, predecible y auditable, donde cada capa tenga una responsabilidad y el backend sea el único punto de datos.

---

## 1. Vista general

```text
┌──────────────────────────────────────────────────────────────┐
│ Navegador                                                    │
│                                                              │
│  Router ──► Guards ──► AppShell ──► Página (feature)         │
│                                   │                          │
│                                   ├── components/ (UI)       │
│                                   ├── stores/ (estado)       │
│                                   └── api/ (fetch)           │
│                                            │                 │
└────────────────────────────────────────────┼─────────────────┘
                                             │ HTTP /api/*
                                             ▼
                                   Backend Node.js + Express
```

**Regla de dependencia:**

```text
router → features → components
              │
              ├── api/
              ├── stores/
              └── utils/ · constants/
```

- `features/` puede importar de `components/`, `api/`, `stores/`, `utils/`, `constants/`.
- `components/` **no** importa de `features/`.
- `api/` no conoce la UI.
- `utils/` y `constants/` no importan nada de la app.

---

## 2. Capas

| Capa | Carpeta | Responsabilidad | Prohibido |
|---|---|---|---|
| Entrada | `main.js`, `app.js` | Montaje, router, sesión inicial | Reglas de negocio |
| Router | `router/` | Rutas, params, guards, título | Fetch de datos |
| Layout | `components/layout/` | AppShell, sidebar, topbar | Datos de una feature |
| Feature | `features/` | Estado y composición de una pantalla | Llamar `fetch` directo |
| API | `api/` | Serializar, paginar, lanzar `ApiError` | Tocar el DOM |
| Estado | `stores/` | Sesión, filtros, toasts | Persistir datos del servidor |
| UI | `components/ui`, `data`, `domain`, `charts` | Presentación reutilizable | Fetch |
| Utilidades | `utils/` | Fechas, formato, validación, storage | Conocer pantallas |

---

## 3. Flujo de una petición

```text
1. El usuario interactúa en una página.
2. La página llama a `api/<recurso>.js`.
3. `client.js` añade base URL, headers y timeout.
4. Respuesta 2xx → devuelve `body.data` (+ `paginacion`).
5. Respuesta no 2xx → lanza `ApiError(status, code, message, details)`.
6. La página captura y llama a `handleError(err, contexto)`.
7. `handleError` decide: inline, toast, banner, redirect o pantalla.
8. La página pinta `loading | empty | error | data`.
```

### Formato de datos

El cliente normaliza el sobre del backend:

```js
// GET /api/incidentes
{ data: [...], paginacion: { page, limit, total, totalPaginas } }
// → { items: [...], paginacion: {...} }
```

Las features nunca ven `body.data` ni `body.error` directamente.

---

## 4. AppShell

Componente de layout que se monta una vez para todas las rutas privadas.

```text
AppShell
├── Topbar        → menú móvil, marca, breadcrumb, usuario
├── Sidebar       → navegación por rol
├── Banner        → sin conexión / servicio no disponible
├── main#outlet   → página actual
└── ToastHost     → notificaciones
```

Responsabilidades:

1. Navegación persistente y estado activo.
2. Identidad: nombre, rol, área, logout.
3. Breadcrumbs y título del documento.
4. Servicios globales de UI (banner, toasts, confirmación).
5. Ocultar secciones no permitidas por rol.

No hace fetch de datos de página ni cálculos.

---

## 5. Router

- History API, rutas declarativas con `path`, `title`, `roles`, `layout`.
- Dos layouts: `public` (login, 404 público) y `app` (AppShell).
- Guard de sesión: sin usuario → `/login?redirect=<ruta>`.
- Guard de rol: rol insuficiente → `/403`.
- Catch-all → `/404`.
- `document.title` se actualiza en cada navegación.

```js
// router/routes.js (forma)
export const routes = [
  { path: "/login", layout: "public", render: LoginPage },
  { path: "/dashboard", layout: "app", roles: ["USUARIO","ADMINISTRADOR"], render: DashboardPage },
  { path: "/incidentes", layout: "app", render: IncidentesListPage },
  { path: "/incidentes/nuevo", layout: "app", render: IncidenteFormPage },
  { path: "/incidentes/:id", layout: "app", render: IncidenteDetailPage },
  { path: "/conocimiento", layout: "app", render: ArticulosListPage },
  { path: "/conocimiento/:id", layout: "app", render: ArticuloDetailPage },
  { path: "/administracion/*", layout: "app", roles: ["ADMINISTRADOR"], render: AdminPage },
  { path: "/403", layout: "app", render: ForbiddenPage },
  { path: "/404", layout: "app", render: NotFoundPage },
  { path: "*", redirect: "/404" },
];
```

---

## 6. Estado

Sin librería global en el MVP. Tres almacenes pequeños:

| Store | Contenido | Persistencia |
|---|---|---|
| `sessionStore` | Usuario, rol, área, token/sesión | `sessionStorage` (token) |
| `filtersStore` | Filtros de incidentes y analítica | Query string |
| `toastStore` | Cola de notificaciones | Memoria |

Reglas:

1. **La URL es la fuente de verdad de los filtros** (compartir enlace = mismo resultado).
2. Los datos del servidor no se cachean entre pantallas en el MVP; se recargan.
3. El estado de una página vive en su feature, no en un store global.
4. No se guardan datos sensibles en `localStorage`.

---

## 7. Decisiones de arquitectura (ADRs)

### ADR-FE-01 · Vite + JavaScript ESM

| Campo | Detalle |
|---|---|
| Contexto | El backend define frontend HTML/CSS/JS; el equipo maneja JavaScript. |
| Decisión | Vite + ESM + CSS con tokens; sin framework obligatorio. |
| Alternativa | React/Vue: permitida si el equipo lo decide; la estructura por features se mantiene. |
| Consecuencia | Menos dependencias; el equipo implementa render y router. |
| Mitigación | Componentes pequeños, plantillas seguras y pruebas. |

### ADR-FE-02 · Un único cliente HTTP

| Campo | Detalle |
|---|---|
| Decisión | Todo pasa por `api/client.js`; ninguna feature usa `fetch`. |
| Consecuencia | Un solo lugar para base URL, timeout, `ApiError` y normalización. |

### ADR-FE-03 · AppShell persistente

| Campo | Detalle |
|---|---|
| Decisión | Sidebar y topbar no se re-renderizan al navegar. |
| Consecuencia | Menos parpadeo y un solo lugar para sesión y toasts. |

### ADR-FE-04 · URL como estado de filtros

| Campo | Detalle |
|---|---|
| Decisión | `fechaInicio`, `fechaFin`, `categoriaId`, `prioridad`, `estado`, `page`, `limit` viven en query string. |
| Consecuencia | Enlaces compartibles y recarga consistente. |

### ADR-FE-05 · Gráficos sin cálculo

| Campo | Detalle |
|---|---|
| Decisión | Chart.js solo pinta lo que devuelve `/api/analitica/*`. |
| Consecuencia | Se cumple RF07: ninguna cifra se recalcula en cliente. |

### ADR-FE-06 · Render seguro

| Campo | Detalle |
|---|---|
| Decisión | Datos del usuario se insertan con `textContent` o plantillas escapadas; nunca `innerHTML` con datos. |
| Consecuencia | Mitiga XSS en títulos, descripciones y respuestas del asistente. |

### ADR-FE-07 · Roles visuales hasta que exista auth

| Campo | Detalle |
|---|---|
| Decisión | Ocultar acciones por rol, pero no considerarlo seguridad. |
| Consecuencia | Se documenta como deuda en `13-bloqueos-backend.md`. |

---

## 8. Seguridad

| Control | Implementación |
|---|---|
| Frontera | `VITE_API_URL` solo apunta al backend. |
| Secretos | Ninguno en el bundle; no hay claves de IA. |
| XSS | Escape de datos; sin `innerHTML` dinámico. |
| CSRF | Si se usa cookie, el backend debe enviar `SameSite`; si JWT, en memoria/sessionStorage. |
| Enlaces externos | `rel="noopener noreferrer"`. |
| Errores | No mostrar `details` internos en producción. |
| Dependencias | `npm audit` en CI. |

---

## 9. Rendimiento

- Chart.js se carga solo en dashboard/analítica (`import()` diferido).
- Listados paginados (máx. 100).
- Imágenes/iconos SVG inline; sin fuentes externas bloqueantes.
- `prefers-reduced-motion` respetado.
- Evitar re-render del AppShell.

---

## 10. Despliegue

```text
Docker/Nginx
├── estáticos de dist/
└── proxy /api → backend:3000
```

- El frontend se sirve como estático.
- El proxy evita CORS en producción y mantiene una sola origen.
- `VITE_API_URL=/api` en producción; `http://localhost:3000/api` en desarrollo.
