# 03 · Estructura del proyecto

> **Principio:** estructura por **features** (pantalla/dominio), no por tipo de archivo. Una persona que busque "incidentes" encuentra todo en una carpeta.

---

## 1. Árbol completo

```text
nexsupport_ai_frontend/
├── README.md
├── docs/                              # esta documentación
├── index.html                         # shell HTML, meta y #app
├── vite.config.js                     # proxy /api y alias
├── .env.example                       # VITE_API_URL
├── .gitignore
├── package.json
├── public/
│   ├── favicon.svg
│   └── fonts/                         # solo si se usan fuentes locales
├── src/
│   ├── main.js                        # bootstrap: sesión + router
│   ├── app.js                         # composición de layouts y guards
│   │
│   ├── router/
│   │   ├── routes.js                  # tabla de rutas
│   │   ├── router.js                  # History API, match, navegación
│   │   └── guards.js                  # requiereSesion, requiereRol
│   │
│   ├── api/
│   │   ├── client.js                  # fetch único + timeout
│   │   ├── errors.js                  # ApiError + handleError
│   │   ├── auth.api.js                # ⚠️ pendiente backend
│   │   ├── incidentes.api.js
│   │   ├── articulos.api.js
│   │   ├── asistente.api.js
│   │   ├── analitica.api.js
│   │   ├── catalogos.api.js           # ⚠️ pendiente backend
│   │   └── salud.api.js
│   │
│   ├── stores/
│   │   ├── session.store.js
│   │   ├── filters.store.js
│   │   └── toast.store.js
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── login.page.js
│   │   │   └── recuperar-password.page.js   # opcional
│   │   ├── dashboard/
│   │   │   ├── dashboard.page.js
│   │   │   ├── dashboard.filters.js
│   │   │   ├── kpi-cards.js
│   │   │   └── dashboard.charts.js
│   │   ├── incidentes/
│   │   │   ├── list/
│   │   │   │   ├── incidentes-list.page.js
│   │   │   │   ├── incidentes-filters.js
│   │   │   │   └── incidentes-table.js
│   │   │   ├── form/
│   │   │   │   ├── incidente-form.page.js
│   │   │   │   └── incidente-form.js
│   │   │   └── detail/
│   │   │       ├── incidente-detail.page.js
│   │   │       ├── incidente-summary.js
│   │   │       ├── incidente-estado.js
│   │   │       └── incidente-tabs.js
│   │   ├── asistente/
│   │   │   ├── asistente-panel.js
│   │   │   ├── asistente-fuentes.js
│   │   │   ├── asistente-historial.js
│   │   │   └── calificacion-panel.js
│   │   ├── conocimiento/
│   │   │   ├── list/
│   │   │   │   ├── articulos-list.page.js
│   │   │   │   └── articulos-table.js
│   │   │   ├── form/
│   │   │   │   ├── articulo-form.page.js
│   │   │   │   └── articulo-form.js
│   │   │   └── detail/
│   │   │       ├── articulo-detail.page.js
│   │   │       └── reindex-panel.js
│   │   ├── analitica/
│   │   │   ├── analitica.page.js
│   │   │   └── analitica.charts.js
│   │   ├── administracion/
│   │   │   ├── categorias.page.js
│   │   │   ├── usuarios.page.js
│   │   │   └── areas.page.js
│   │   ├── perfil/
│   │   │   └── perfil.page.js
│   │   └── system/
│   │       ├── not-found.page.js
│   │       └── forbidden.page.js
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── app-shell.js
│   │   │   ├── topbar.js
│   │   │   ├── sidebar.js
│   │   │   └── breadcrumbs.js
│   │   ├── ui/
│   │   │   ├── button.js
│   │   │   ├── input.js
│   │   │   ├── select.js
│   │   │   ├── textarea.js
│   │   │   ├── switch.js
│   │   │   ├── modal.js
│   │   │   ├── tabs.js
│   │   │   ├── toast.js
│   │   │   ├── badge.js
│   │   │   ├── spinner.js
│   │   │   ├── skeleton.js
│   │   │   └── pagination.js
│   │   ├── data/
│   │   │   ├── data-table.js
│   │   │   ├── filters-bar.js
│   │   │   ├── empty-state.js
│   │   │   ├── error-state.js
│   │   │   └── confirm-dialog.js
│   │   ├── domain/
│   │   │   ├── estado-badge.js
│   │   │   ├── prioridad-badge.js
│   │   │   ├── consulta-estado-badge.js
│   │   │   ├── fuente-card.js
│   │   │   ├── star-rating.js
│   │   │   └── article-status.js
│   │   └── charts/
│   │       ├── chart-wrapper.js
│   │       ├── line-chart.js
│   │       ├── bar-chart.js
│   │       ├── donut-chart.js
│   │       └── histogram.js
│   │
│   ├── utils/
│   │   ├── fechas.js                  # ISO ↔ local, rangos inclusivos
│   │   ├── formato.js                 # números, porcentajes, plurales
│   │   ├── validacion.js              # título, descripción, puntuación
│   │   ├── dom.js                     # el(), escapeHtml(), delegate()
│   │   ├── query.js                   # URLSearchParams ↔ filtros
│   │   └── storage.js                 # sessionStorage seguro
│   │
│   ├── constants/
│   │   ├── estados.js
│   │   ├── prioridades.js
│   │   ├── consultas.js
│   │   ├── roles.js
│   │   └── textos.js                  # copys centralizados
│   │
│   └── styles/
│       ├── tokens.css
│       ├── base.css
│       ├── layouts.css
│       ├── components.css
│       └── utilities.css
│
└── tests/
    ├── unit/
    │   ├── client.test.js
    │   ├── fechas.test.js
    │   ├── query.test.js
    │   └── validacion.test.js
    └── e2e/
        ├── login.spec.js
        ├── incidentes.spec.js
        ├── asistente.spec.js
        ├── conocimiento.spec.js
        └── dashboard.spec.js
```

---

## 2. Responsabilidad de archivos clave

| Archivo | Responsabilidad | No debe |
|---|---|---|
| `main.js` | Cargar sesión, montar router, registrar listeners globales | Contener reglas de negocio |
| `app.js` | Elegir layout público/app, resolver guard, renderizar | Fetch de datos |
| `router/router.js` | `match(path)`, `navigate()`, `popstate`, params | Conocer pantallas |
| `router/guards.js` | Sesión y rol | Llamar API |
| `api/client.js` | Base URL, timeout, `ApiError`, normalización | Tocar el DOM |
| `api/*.api.js` | Un recurso por archivo; funciones pequeñas | Formatear fechas de pantalla |
| `stores/session.store.js` | Usuario y sesión | Guardar contraseña |
| `features/*/*.page.js` | Componer la pantalla y su estado | Importar otra feature |
| `components/*` | Presentación reutilizable | Fetch |
| `utils/*` | Funciones puras | Estado global |
| `constants/*` | Enums y copys | Lógica |

---

## 3. Convenciones de nombres

| Tipo | Convención | Ejemplo |
|---|---|---|
| Página | `kebab-case.page.js` | `incidentes-list.page.js` |
| Componente | `kebab-case.js` | `estado-badge.js` |
| API | `<recurso>.api.js` | `incidentes.api.js` |
| Store | `<nombre>.store.js` | `session.store.js` |
| Utilidad | `camelCase.js` | `fechas.js` |
| Test | `<archivo>.test.js` / `<flujo>.spec.js` | `client.test.js` |
| CSS | `kebab-case.css` | `tokens.css` |
| Constante | `UPPER_SNAKE` | `ESTADOS_INCIDENTE` |
| Función | `camelCase`, verbo | `listarIncidentes()` |
| Evento | `data-action="..."` | `data-action="logout"` |

---

## 4. Archivos que dependen de bloqueos

| Archivo | Bloqueo | Workaround |
|---|---|---|
| `api/auth.api.js` | No hay endpoints de auth | Interfaz + adaptador mock |
| `features/auth/login.page.js` | Ídem | Login simulado con usuario de seed |
| `api/catalogos.api.js` | No hay `/categorias`, `/usuarios`, `/areas` | Datos temporales en `constants/` |
| `features/administracion/*` | Ídem | Pantallas maquetadas, sin guardar |
| `features/asistente/*` (similares) | No hay `/similares` | No se implementa en MVP |

> Cada workaround se marca en el código con `// TODO(BLOQUEO-Bxx)` y se registra en `13-bloqueos-backend.md`.

---

## 5. Lo que no se crea

- `node_modules/` versionado.
- Carpetas vacías sin propósito.
- Un archivo `helpers.js` gigante.
- Componentes genéricos sin uso real.
- Duplicados de enums: una sola fuente en `constants/`.
