# 05 · Navegación y roles

---

## 1. Sitemap

```text
PÚBLICO
├── /login
├── /recuperar-password          (opcional)
└── /404                         (sin sesión)

PRIVADO (AppShell)
├── /dashboard
├── /incidentes
│   ├── /incidentes
│   ├── /incidentes/nuevo
│   └── /incidentes/:id
│       ├── ?tab=asistente
│       ├── ?tab=historial
│       └── ?tab=similares       (opcional)
├── /conocimiento
│   ├── /conocimiento
│   ├── /conocimiento/nuevo      (admin)
│   ├── /conocimiento/:id
│   └── /conocimiento/:id/editar (admin)
├── /asistente                   (opcional; atajo)
├── /analitica
├── /administracion              (admin)
│   ├── /administracion/categorias
│   ├── /administracion/usuarios
│   └── /administracion/areas
├── /perfil
├── /403
└── /404
```

---

## 2. Sidebar

| Orden | Ítem | Ruta | Visible para | Icono |
|---|---|---|---|---|
| 1 | Dashboard | `/dashboard` | Ambos | `grid` |
| 2 | Incidentes | `/incidentes` | Ambos | `alert-triangle` |
| 3 | Conocimiento | `/conocimiento` | Ambos | `book-open` |
| 4 | Asistente | `/incidentes?tab=...` o `/asistente` | Ambos | `sparkles` |
| 5 | Analítica | `/analitica` | Ambos | `chart-bar` |
| 6 | Administración | `/administracion/categorias` | Admin | `settings` |
| — | Perfil | `/perfil` | Ambos | menú de usuario |

Reglas:

- El ítem activo se marca con `aria-current="page"`.
- En móvil, el sidebar se convierte en drawer con foco atrapado y `Esc` para cerrar.
- La sección activa se deriva de la ruta, no de un estado manual.

---

## 3. Matriz de permisos

| Acción / ruta | `USUARIO` | `ADMINISTRADOR` |
|---|---|---|
| `/dashboard` | ✅ | ✅ |
| `/incidentes` (ver, crear) | ✅ | ✅ |
| Cambiar estado de incidente | ✅ | ✅ |
| Consultar asistente | ✅ | ✅ |
| Calificar respuesta | ✅ | ✅ |
| `/conocimiento` (ver/buscar) | ✅ | ✅ |
| Crear/editar artículo | ❌ | ✅ |
| Activar/verificar artículo | ❌ | ✅ |
| Reindexar | ❌ | ✅ |
| `/administracion/*` | ❌ | ✅ |
| `/perfil` | ✅ | ✅ |

> **Importante:** estos permisos son de **interfaz**. El backend aún no autoriza; un usuario podría llamar la API directamente. Se documenta como deuda en `13-bloqueos-backend.md`.

---

## 4. Guards

### `requiereSesion`

```text
sin sesión válida
  → guardar ruta destino
  → /login?redirect=<ruta>
```

Al volver del login:

```text
redirect válido y empieza por "/"
  → navegar a redirect
si no
  → /dashboard
```

### `requiereRol`

```text
rol no incluido en route.roles
  → /403
```

### Reglas

1. El guard corre **antes** de renderizar la página.
2. No se llama a la API para decidir el rol en cada navegación; se usa la sesión cargada.
3. Si la sesión expira durante una petición (`401`), se limpia la sesión y se redirige al login con `redirect`.
4. Los guards no son seguridad: son navegación.

---

## 5. Redirecciones

| Desde | Condición | Hacia |
|---|---|---|
| `/` | autenticado | `/dashboard` |
| `/` | sin sesión | `/login` |
| `/login` | ya autenticado | `/dashboard` |
| ruta privada | sin sesión | `/login?redirect=...` |
| `/administracion/*` | rol `USUARIO` | `/403` |
| URL desconocida | — | `/404` |
| `/incidentes/:id` inexistente | 404 API | estado en página (no redirige) |

---

## 6. Breadcrumbs

| Ruta | Breadcrumb |
|---|---|
| `/dashboard` | Inicio |
| `/incidentes` | Inicio / Incidentes |
| `/incidentes/nuevo` | Inicio / Incidentes / Nuevo |
| `/incidentes/:id` | Inicio / Incidentes / #3 |
| `/conocimiento` | Inicio / Conocimiento |
| `/conocimiento/:id` | Inicio / Conocimiento / Título |
| `/administracion/usuarios` | Inicio / Administración / Usuarios |
| `/perfil` | Inicio / Perfil |

El último elemento no es enlace y lleva `aria-current="page"`.

---

## 7. Convenciones de URL

| Tema | Regla |
|---|---|
| Filtros | Query string, no estado oculto |
| Pestañas | `?tab=asistente` (recargable y compartible) |
| Paginación | `?page=2&limit=20` |
| Búsqueda | `?busqueda=dns` |
| Booleanos | `?soloElegibles=true` |
| Rutas | `kebab-case`, sin `.html` |
| IDs | Enteros positivos; si no, 404 |

---

## 8. Navegación móvil

- Topbar con botón hamburguesa.
- Drawer lateral con overlay.
- `Esc`, clic en overlay y selección de ítem cierran.
- El foco vuelve al botón que abrió el drawer.
- `aria-expanded` y `aria-controls` correctos.

---

## 9. Estados de navegación

| Estado | UI |
|---|---|
| Ruta cargando | Barra fina superior (opcional) + skeleton de página |
| Ruta con error de render | F-20 con recarga |
| Sesión expirada | Toast "Sesión expirada" + redirect |
| Sin permiso | F-19 |
| Ruta inexistente | F-18 |

---

## 10. Título del documento

Formato: `<Pantalla> · Next Support`

| Ruta | Título |
|---|---|
| `/login` | Iniciar sesión · Next Support |
| `/dashboard` | Dashboard · Next Support |
| `/incidentes` | Incidentes · Next Support |
| `/incidentes/3` | Incidente #3 · Next Support |
| `/404` | Página no encontrada · Next Support |
