# 04 · Pantallas

> **Convención:** cada pantalla tiene ID, ruta, roles, objetivo, endpoints, estructura, estados, validaciones y criterios de aceptación.
> **Estados obligatorios en toda pantalla con datos:** `loading`, `empty`, `error`, `data`. Los errores se rigen por `07-errores-y-estados.md`.

---

## 0. Resumen

| ID | Pantalla | Ruta | Rol | Prioridad | Estado backend |
|---|---|---|---|---|---|
| F-01 | Login | `/login` | Público | Alta | ⚠️ Sin endpoint |
| F-02 | Recuperar contraseña | `/recuperar-password` | Público | Baja | ⚠️ Sin endpoint |
| F-03 | Dashboard | `/dashboard` | Ambos | Alta | ✅ |
| F-04 | Incidentes · listado | `/incidentes` | Ambos | Alta | ✅ (filtros de catálogo ⚠️) |
| F-05 | Incidente · alta | `/incidentes/nuevo` | Ambos | Alta | ⚠️ Catálogos |
| F-06 | Incidente · detalle | `/incidentes/:id` | Ambos | Alta | ✅ |
| F-07 | Asistente RAG | pestaña de F-06 | Ambos | Alta | ⚠️ Depende de n8n |
| F-08 | Historial de asistencias | pestaña de F-06 | Ambos | Alta | ✅ |
| F-09 | Calificación | modal de F-06/F-08 | Ambos | Alta | ⚠️ `usuario_id` por auth |
| F-10 | Conocimiento · listado | `/conocimiento` | Ambos | Alta | ✅ |
| F-11 | Artículo · alta/edición | `/conocimiento/nuevo`, `/conocimiento/:id/editar` | Administrador | Media | ✅ (autor ⚠️) |
| F-12 | Artículo · detalle | `/conocimiento/:id` | Ambos | Media | ✅ |
| F-13 | Analítica · reportes | `/analitica` | Ambos | Media | ✅ |
| F-14 | Admin · categorías | `/administracion/categorias` | Administrador | Baja | ❌ |
| F-15 | Admin · usuarios | `/administracion/usuarios` | Administrador | Baja | ❌ |
| F-16 | Admin · áreas | `/administracion/areas` | Administrador | Baja | ❌ |
| F-17 | Perfil | `/perfil` | Ambos | Media | ⚠️ Sin endpoint |
| F-18 | 404 | `/404` + catch-all | Ambos | Media | — |
| F-19 | 403 | `/403` | Ambos | Media | — |
| F-20 | Error global / sin conexión | estado | Ambos | Media | — |

---

## F-01 · Login

| Campo | Detalle |
|---|---|
| **Ruta** | `/login` (layout público) |
| **Roles** | Público |
| **Objetivo** | Autenticar al usuario activo y redirigir a la ruta solicitada |
| **Endpoints** | ⚠️ Propuesto: `POST /api/auth/login`, `GET /api/auth/me` |
| **Archivos** | `features/auth/login.page.js`, `api/auth.api.js` |

**Estructura**

```text
┌──────────────────────────────────────────────┐
│  Panel de marca        │  Formulario         │
│  · logo                │  · correo           │
│  · claim               │  · contraseña       │
│  · beneficios          │  · mostrar/ocultar  │
│                        │  · [Entrar]         │
│                        │  · error general    │
└──────────────────────────────────────────────┘
```

**Estados**

| Estado | Comportamiento |
|---|---|
| Inicial | Campos vacíos, foco en correo |
| Enviando | Botón con spinner y `disabled` |
| Credenciales inválidas | Mensaje genérico "Correo o contraseña incorrectos" (no revelar cuál) |
| Usuario inactivo | "Tu cuenta está desactivada. Contacta a soporte." |
| Backend caído | Banner de servicio no disponible + Reintentar |
| Ya autenticado | Redirige a `/dashboard` |

**Validaciones**

- Correo: requerido, formato básico, minúsculas.
- Contraseña: requerida, mínimo 8.
- Sin bloquear por complejidad en cliente (la política es del backend).

**Criterios de aceptación**

1. `Enter` envía el formulario.
2. El error no revela si el correo existe.
3. Tras login, vuelve a `?redirect=` si es una ruta interna; si no, `/dashboard`.
4. El token/sesión no se guarda en `localStorage` si el equipo elige cookie.
5. La pantalla funciona sin JavaScript solo para mostrar el formulario (mejora progresiva).

**Bloqueo:** sin endpoints, se implementa con un adaptador mock y usuario de seed; nunca se hardcodea una contraseña en producción.

---

## F-02 · Recuperar contraseña (opcional)

| Campo | Detalle |
|---|---|
| **Ruta** | `/recuperar-password` |
| **Objetivo** | Solicitar restablecimiento |
| **Endpoints** | ⚠️ Propuesto: `POST /api/auth/recuperar` |

**Estructura:** correo + botón + mensaje genérico "Si el correo existe, enviamos instrucciones".

**Criterio:** la respuesta es siempre la misma exista o no la cuenta. Si el backend no lo implementa, la pantalla se oculta del MVP.

---

## F-03 · Dashboard

| Campo | Detalle |
|---|---|
| **Ruta** | `/dashboard` |
| **Roles** | `USUARIO`, `ADMINISTRADOR` |
| **Objetivo** | Ver el estado operativo y la efectividad del asistente en una sola vista |
| **Endpoints** | `GET /api/analitica/dashboard` (principal) · individuales para F-13 |
| **Archivos** | `features/dashboard/*`, `components/charts/*` |

**Estructura**

```text
PageHeader: "Dashboard" + rango de fechas activo + [Actualizar]
FiltersBar: fechaInicio · fechaFin · categoría · prioridad · [Limpiar]
├── Fila KPI (4 tarjetas)
│   ├── Total incidentes
│   ├── % Resolución
│   ├── Tiempo promedio (h)
│   └── Consultas RAG respondidas
├── Fila gráficos
│   ├── Tendencia semanal (línea)
│   ├── Por categoría (barras horizontales)
│   └── Distribución por estado / prioridad (dona)
└── Fila RAG
    ├── Efectividad RAG (dona o barras)
    └── Calificaciones (histograma 1–5 + promedio)
```

**Datos del contrato**

`resumen`: `total`, `abiertos`, `enProgreso`, `resueltos`, `cerrados`, `porcentajeResolucion`, `promedioHoras`, `porEstado[]`, `porPrioridad[]`.
`porCategoria[]`: `categoriaId`, `categoria`, `total`, `porcentaje`.
`tendenciaSemanal[]`: `semana`, `total`.
`efectividadRag[]`: `estado`, `total`, `porcentaje`.
`calificaciones`: `total`, `promedio`, `histograma[]`.

**Estados**

| Estado | Comportamiento |
|---|---|
| Loading | Skeletons con la misma altura de tarjetas (evita salto) |
| Sin datos | "No hay incidentes en el rango seleccionado" + limpiar filtros |
| Error 503 | Banner "Base de datos no disponible" + Reintentar |
| Error 500 | ErrorState con reintento |
| Datos | Tarjetas + gráficos |

**Reglas**

1. **Cero cálculos locales.** El porcentaje, promedio y totales se muestran tal cual.
2. Los filtros se reflejan en la URL.
3. Cada gráfico tiene tabla o resumen textual accesible.
4. Un rango invertido se bloquea antes de llamar.
5. `fechaFin` se envía como fecha inclusiva; el backend la interpreta hasta 23:59:59.999.

**Criterios de aceptación**

1. El número de la tarjeta coincide con el JSON del endpoint.
2. Cambiar un filtro actualiza todas las tarjetas con una sola petición.
3. La inspección de red solo muestra `/api/analitica/*`.
4. Los gráficos no se muestran vacíos sin mensaje.
5. El dashboard carga en < 2.5 s con datos del seed.

---

## F-04 · Incidentes · listado

| Campo | Detalle |
|---|---|
| **Ruta** | `/incidentes` |
| **Roles** | Ambos |
| **Endpoints** | `GET /api/incidentes` · `GET /api/categorias` ⚠️ |
| **Archivos** | `features/incidentes/list/*` |

**Estructura**

```text
PageHeader: "Incidentes" + [Nuevo incidente]
FiltersBar
├── fechaInicio / fechaFin
├── categoría (select)
├── prioridad (select)
├── estado (select)
└── [Aplicar] [Limpiar]
Tabla
├── ID · Título · Categoría · Prioridad · Estado · Creado · Responsable
└── Acción: Ver detalle
Pagination: « 1 2 3 » + "40 resultados"
```

**Columnas**

| Columna | Fuente | Formato |
|---|---|---|
| ID | `id` | `#40` |
| Título | `titulo` | truncado a 60 con tooltip |
| Categoría | `categoria.nombre` | texto |
| Prioridad | `prioridad` | badge |
| Estado | `estado` | badge |
| Creado | `fechaCreacion` | `dd MMM yyyy, HH:mm` |
| Responsable | `usuarioId` / `usuario.nombre` | nombre o `#id` |

**Estados**

- Loading: 8 filas skeleton.
- Vacío sin filtros: "Aún no hay incidentes" + CTA.
- Vacío con filtros: "No hay resultados con estos filtros" + limpiar.
- Error 400: mensaje de filtro inválido.
- Error 500: ErrorState.

**Criterios**

1. Filtros y página en la URL.
2. Cambiar de página conserva filtros.
3. El total mostrado es `paginacion.total`.
4. Un clic en fila abre el detalle; teclado también (Enter).
5. No se muestra borrado.

---

## F-05 · Incidente · alta

| Campo | Detalle |
|---|---|
| **Ruta** | `/incidentes/nuevo` |
| **Roles** | Ambos |
| **Endpoints** | `POST /api/incidentes` · catálogos ⚠️ |
| **Archivos** | `features/incidentes/form/*` |

**Estructura**

```text
PageHeader: "Nuevo incidente" + breadcrumb
Formulario
├── Título *            (5–200)
├── Descripción *       (10–5000, contador)
├── Categoría *         (select)
├── Prioridad *         (radio o select: BAJA/MEDIA/ALTA/CRITICA)
├── Usuario responsable * (select o "yo")
├── Aviso: el estado inicial es ABIERTO
└── [Cancelar] [Crear incidente]
```

**Validaciones en cliente**

| Campo | Regla | Mensaje |
|---|---|---|
| título | requerido, 5–200 | "El título debe tener entre 5 y 200 caracteres." |
| descripción | requerido, 10–5000 | "La descripción debe tener al menos 10 caracteres." |
| categoría | requerido | "Selecciona una categoría." |
| prioridad | requerido, enum | "Selecciona una prioridad." |
| usuario | requerido | "Selecciona un responsable." |

**Errores del backend**

| Código | Dónde |
|---|---|
| `VALIDACION_FALLIDA` | inline por campo según `details` |
| `CATEGORIA_INEXISTENTE` | bajo el select de categoría |
| `USUARIO_INEXISTENTE` | bajo el select de usuario |
| `JSON_INVALIDO` | banner del formulario |

**Criterios**

1. No se pierde lo escrito ante un error.
2. Al crear, redirige al detalle con toast "Incidente #41 creado".
3. El botón se deshabilita mientras envía (evita duplicados).
4. Si el usuario autenticado existe, se preselecciona como responsable.
5. Sin catálogos, los selects muestran datos temporales con aviso visible.

---

## F-06 · Incidente · detalle

| Campo | Detalle |
|---|---|
| **Ruta** | `/incidentes/:id` |
| **Roles** | Ambos |
| **Endpoints** | `GET /api/incidentes/:id` · `PATCH /api/incidentes/:id/estado` · `GET .../asistencias` |
| **Archivos** | `features/incidentes/detail/*` |

**Estructura**

```text
PageHeader
├── "#3 · Error al abrir el ERP"
├── badges: prioridad · estado
└── [Cambiar estado ▾]

Resumen
├── Descripción
├── Categoría · Responsable · Área
├── Creado · Resuelto (o "—")
└── Última actualización

Tabs
├── Asistente IA   → F-07
├── Historial      → F-08
└── Similares      → opcional, sin endpoint
```

**Cambio de estado**

- Selector con `ABIERTO`, `EN_PROGRESO`, `RESUELTO`, `CERRADO`.
- Al elegir `RESUELTO`/`CERRADO`, aviso: "Se registrará la fecha de resolución".
- Al reabrir, aviso: "Se limpiará la fecha de resolución".
- Confirmación solo si el cambio cierra un incidente con consultas.

**Estados**

- 404 `INCIDENTE_NO_ENCONTRADO`: estado dentro de página con "Volver al listado".
- Error 500: ErrorState.
- Loading: skeleton de cabecera y tabs.

**Criterios**

1. El detalle muestra las consultas IA con respuesta, fuentes y calificaciones.
2. Cambiar estado actualiza la cabecera sin recargar la página.
3. Un fallo al cambiar estado revierte el selector y muestra toast.
4. El enlace directo funciona y respeta el guard de sesión.

---

## F-07 · Asistente RAG

| Campo | Detalle |
|---|---|
| **Ubicación** | Pestaña de F-06; opcional página `/asistente?incidenteId=` |
| **Endpoints** | `POST /api/asistente/consultar` |
| **Archivos** | `features/asistente/asistente-panel.js`, `asistente-fuentes.js` |

**Estructura**

```text
┌──────────────────────────────────────────────────────────┐
│ Consultar al asistente                                   │
│ [Descripción del problema.............................]  │
│ 0/2000                          [Consultar]              │
├──────────────────────────────────────────────────────────┤
│ Resultado                                                │
│ ├── PENDIENTE   → spinner "Buscando en la base..."       │
│ ├── RESPONDIDA  → solución + pasos + fuentes             │
│ ├── SIN_RESULTADOS → aviso informativo                   │
│ └── ERROR       → panel con Reintentar                   │
└──────────────────────────────────────────────────────────┘
```

**Estado RESPONDIDA**

```text
Solución sugerida
  <texto>

Pasos recomendados
  1. ...
  2. ...

Fuentes (2)
┌────────────────────────────────────────────┐
│ Falla intermitente de DNS corporativo      │
│ Similitud 91% · [Ver artículo]             │
└────────────────────────────────────────────┘
[¿Fue útil? ★★★★☆]
```

**Reglas**

1. Descripción vacía o solo espacios: no se envía; error inline.
2. El botón se deshabilita durante la petición.
3. `SIN_RESULTADOS` no es error: color informativo, sin botón de calificar.
4. `ERROR`/502/504: mensaje controlado + Reintentar; se indica que quedó registrada.
5. Las fuentes se muestran ordenadas por similitud descendente.
6. La similitud se muestra como porcentaje entero (0.91 → 91%).
7. Nunca se renderiza la respuesta con `innerHTML`; se respeta el texto plano.

**Criterios**

1. Toda cita mostrada proviene de `fuentes[]`.
2. El estado `PENDIENTE` nunca queda colgado: timeout de UI a los 45 s con opción de reintentar.
3. Si no hay `respuestaId`, no se ofrece calificar.
4. El panel conserva la última consulta al cambiar de pestaña (en memoria de la página).

---

## F-08 · Historial de asistencias

| Campo | Detalle |
|---|---|
| **Ubicación** | Pestaña de F-06 |
| **Endpoint** | `GET /api/incidentes/:id/asistencias` |
| **Archivos** | `features/asistente/asistente-historial.js` |

**Estructura**

```text
Timeline (más reciente primero)
├── 20 nov 2026 · RESPONDIDA
│   ├── Pregunta: "..."
│   ├── Respuesta: "..."
│   ├── Fuentes: [DNS corporativo · 91%] [VPN · 84%]
│   └── Calificación: ★★★★★ "Resolvió el problema"
├── 21 nov 2026 · SIN_RESULTADOS
│   └── Pregunta: "..."  (sin respuesta)
└── 21 nov 2026 · ERROR
    └── Pregunta: "..."  (sin respuesta)
```

**Reglas**

1. Orden cronológico descendente.
2. Cada estado tiene badge y color.
3. `respuesta: null` no rompe la tarjeta.
4. Las calificaciones se listan con fecha y comentario.
5. Cada consulta muestra su `consultaId` como dato de trazabilidad.

**Criterios**

1. El historial de un incidente sin consultas muestra EmptyState.
2. Un error de red no oculta el resumen del incidente.
3. El timeline es navegable por teclado.

---

## F-09 · Calificación

| Campo | Detalle |
|---|---|
| **Ubicación** | Modal desde F-07 o inline en F-08 |
| **Endpoint** | `POST /api/respuestas/:id/calificaciones` |
| **Archivos** | `features/asistente/calificacion-panel.js`, `components/domain/star-rating.js` |

**Estructura**

```text
┌────────────────────────────────────┐
│ ¿Qué tan útil fue la respuesta?    │
│ ★ ★ ★ ★ ★   (1–5, teclado)        │
│ [Comentario opcional...........]   │
│ 0/500                              │
│ [Cancelar] [Enviar calificación]   │
└────────────────────────────────────┘
```

**Reglas**

1. Puntuación obligatoria, entera, 1–5.
2. Comentario opcional, máximo 500.
3. Si ya existe calificación del usuario, se precarga y el botón dice "Actualizar".
4. Éxito: toast + actualización local del historial.
5. `404 RESPUESTA_NO_ENCONTRADA`: "La respuesta ya no está disponible".
6. Sin sesión: botón deshabilitado con tooltip "Inicia sesión para calificar".

**Criterios**

1. Las estrellas funcionan con flechas y Enter.
2. No se puede enviar 0 ni 6.
3. El envío es idempotente desde la UI (botón bloqueado).
4. El KPI de calificaciones se refleja al volver al dashboard (recarga).

---

## F-10 · Conocimiento · listado

| Campo | Detalle |
|---|---|
| **Ruta** | `/conocimiento` |
| **Roles** | Ambos (acciones de edición solo admin) |
| **Endpoints** | `GET /api/articulos` · `POST /api/articulos/reindexar` |
| **Archivos** | `features/conocimiento/list/*` |

**Estructura**

```text
PageHeader: "Base de conocimiento" + [Nuevo artículo]* + [Reindexar todo]*
FiltersBar
├── busqueda (título, problema, síntomas)
├── [x] Solo elegibles para RAG
└── [Limpiar]
Tabla
├── Título · Activo · Verificado · Elegible RAG · Actualizado
└── Acción: Ver
Pagination
```

`*` solo `ADMINISTRADOR`.

**Badges**

| Estado | Badge |
|---|---|
| Activo + verificado | "Elegible" (verde) |
| Activo, no verificado | "Sin verificar" (ámbar) |
| Inactivo | "Inactivo" (gris/rojo) |

**Estados**

- Vacío: "No hay artículos" + CTA admin.
- Sin resultados de búsqueda: "No se encontraron artículos para '...'".
- Error: ErrorState.

**Criterios**

1. `soloElegibles` se refleja en la URL.
2. La búsqueda se puede limpiar sin recargar.
3. La tabla indica claramente qué artículos son fuente RAG.
4. Un usuario no admin no ve los botones de edición ni reindexación.

---

## F-11 · Artículo · alta/edición

| Campo | Detalle |
|---|---|
| **Rutas** | `/conocimiento/nuevo`, `/conocimiento/:id/editar` |
| **Roles** | `ADMINISTRADOR` |
| **Endpoints** | `POST /api/articulos`, `PUT /api/articulos/:id` |
| **Archivos** | `features/conocimiento/form/*` |

**Estructura**

```text
PageHeader: "Nuevo artículo" / "Editar artículo"
Formulario
├── Título *
├── Problema *        (textarea)
├── Síntomas *        (textarea)
├── Causa *           (textarea)
├── Solución *        (textarea)
├── [x] Activo
├── [x] Verificado
├── Aviso de elegibilidad:
│     "Este artículo se usará como fuente del asistente."
│     o "No será fuente hasta estar activo y verificado."
└── [Cancelar] [Guardar]
```

**Reglas**

1. Todos los campos de contenido son obligatorios.
2. `activo` inicia en `true`; `verificado` en `false`.
3. Al guardar, mostrar el resultado de `reindexacion`: `solicitada`, `fallida` o `no_requerida`.
4. Si `reindexacion: "fallida"`, aviso no bloqueante: "Guardado. No se pudo indexar; reintenta más tarde."
5. El hash no se envía; lo calcula el backend y se muestra solo en detalle.

**Criterios**

1. Guardar sin cambios no genera reindexación (`no_requerida`).
2. Desmarcar `verificado` muestra el aviso de que deja de ser fuente.
3. El formulario conserva datos ante error 400.
4. Solo admin puede entrar; otro rol recibe 403.

---

## F-12 · Artículo · detalle

| Campo | Detalle |
|---|---|
| **Ruta** | `/conocimiento/:id` |
| **Roles** | Ambos |
| **Endpoints** | `GET /api/articulos/:id`, `PATCH .../estado`, `POST .../reindexar` |
| **Archivos** | `features/conocimiento/detail/*` |

**Estructura**

```text
PageHeader: título + badges (Activo / Verificado / Elegible)
Acciones*: [Editar] [Reindexar]
Contenido
├── Problema
├── Síntomas
├── Causa
└── Solución
Metadatos
├── Autor · Creado · Actualizado
├── Hash de contenido (truncado con copiar)
└── Indexado en (si el backend lo expone)
Panel de estado*
├── [x] Activo
├── [x] Verificado
└── Resultado de la última reindexación
```

`*` solo `ADMINISTRADOR`.

**Criterios**

1. Los switches actualizan `elegibleRag` sin recargar.
2. Desactivar avisa que dejará de usarse como fuente (RN-12).
3. Reindexar muestra `SOLICITADA` y el resumen.
4. Un artículo inactivo muestra banner "No se usa en respuestas del asistente".
5. 404 de artículo → estado dentro de la página.

---

## F-13 · Analítica · reportes

| Campo | Detalle |
|---|---|
| **Ruta** | `/analitica` |
| **Roles** | Ambos |
| **Endpoints** | `GET /api/analitica/resumen`, `/tendencia-semanal`, `/por-categoria`, `/rag`, `/calificaciones` |
| **Archivos** | `features/analitica/*` |

**Estructura**

```text
PageHeader: "Analítica" + rango
FiltersBar compartida
Tabs o secciones
├── Resumen        → totales y distribución
├── Tendencia      → línea semanal (tabla accesible)
├── Categorías     → ranking con porcentaje
├── Asistente RAG  → estados de consulta
└── Calificaciones → promedio + histograma
```

**Reglas**

1. Cada sección consume su endpoint; no se recalcula nada.
2. La tabla textual es la fuente accesible de cada gráfico.
3. Los periodos vacíos se muestran como "sin datos", no como línea en cero inventada.
4. Los filtros son los mismos del dashboard.

**Criterios**

1. Los 5 endpoints responden y la UI muestra sus valores.
2. El cambio de filtro no rompe las secciones.
3. La sección de calificaciones muestra `total`, `promedio` y las 5 barras.

---

## F-14 · Admin · categorías

| Campo | Detalle |
|---|---|
| **Ruta** | `/administracion/categorias` |
| **Roles** | `ADMINISTRADOR` |
| **Endpoints** | ❌ `GET/POST /api/categorias` (propuesto) |
| **Archivos** | `features/administracion/categorias.page.js` |

**Estructura:** tabla (nombre, descripción, nº incidentes) + formulario de alta + edición inline.

**Criterios:** sin endpoint, la pantalla se muestra en modo maqueta con aviso "Función pendiente de backend". No simular persistencia.

---

## F-15 · Admin · usuarios

| Campo | Detalle |
|---|---|
| **Ruta** | `/administracion/usuarios` |
| **Roles** | `ADMINISTRADOR` |
| **Endpoints** | ❌ `GET/POST/PATCH /api/usuarios` (propuesto) |

**Estructura:** tabla (nombre, correo, rol, área, activo) + alta + activar/desactivar.

**Criterios:** el formulario contempla rol `ADMINISTRADOR|USUARIO`, área y activo. Nunca muestra `password_hash`.

---

## F-16 · Admin · áreas

| Campo | Detalle |
|---|---|
| **Ruta** | `/administracion/areas` |
| **Roles** | `ADMINISTRADOR` |
| **Endpoints** | ❌ `GET/POST/PATCH /api/areas` (propuesto) |

**Estructura:** tabla (nombre, descripción, activo, nº usuarios) + alta.

**Criterios:** un área inactiva se conserva para historial; se muestra como "inactiva".

---

## F-17 · Perfil

| Campo | Detalle |
|---|---|
| **Ruta** | `/perfil` |
| **Roles** | Ambos |
| **Endpoints** | ⚠️ `GET /api/auth/me` (propuesto) |

**Estructura**

```text
Card de identidad
├── Avatar con iniciales
├── Nombre · Correo
├── Rol · Área
└── Estado de la cuenta
Preferencias (opcional)
└── [ ] Reducir movimiento
```

**Criterios:** no se permite cambiar correo ni rol en el MVP. Cerrar sesión desde aquí y desde el topbar.

---

## F-18 · 404

| Campo | Detalle |
|---|---|
| **Ruta** | `/404` + catch-all `*` |
| **Roles** | Ambos |
| **Layout** | AppShell si hay sesión; público si no |

**Estructura:** código 404, "Esta página no existe", "Puede que el enlace esté mal o la página se haya movido", botón "Ir al dashboard" y "Volver atrás".

**Diferencia:** el 404 de **recurso** (`INCIDENTE_NO_ENCONTRADO`) no usa esta pantalla; usa un estado dentro de la página.

**Criterios:** cualquier URL desconocida termina aquí; `document.title` = "Página no encontrada · Next Support".

---

## F-19 · 403

| Campo | Detalle |
|---|---|
| **Ruta** | `/403` |
| **Roles** | Ambos |

**Estructura:** "No tienes permiso para esta sección", explicación del rol requerido, botón "Volver al dashboard" y "Iniciar sesión con otra cuenta".

**Criterios:** se muestra al intentar `/administracion/*` con rol `USUARIO`. No revela datos de la sección.

---

## F-20 · Error global / sin conexión

| Campo | Detalle |
|---|---|
| **Ubicación** | Banner en AppShell + ErrorState de página |
| **Componentes** | `components/data/error-state.js`, banner en `app-shell.js` |

**Casos**

| Caso | UI |
|---|---|
| Sin red | Banner persistente "Sin conexión" + Reintentar |
| 503 backend | Banner "Servicio no disponible" |
| 500 en página | ErrorState con código y reintento |
| Error de render | Pantalla de error con recarga |

**Criterios:** el banner no tapa el contenido; `aria-live="assertive"` solo para fallos críticos; se puede cerrar el banner si hay datos en caché de la página.

---

## Anexo · Flujos principales

### Flujo de asistencia

```text
Listado de incidentes
  → Detalle (#id)
    → Pestaña Asistente
      → Escribir descripción
      → POST /api/asistente/consultar
      → RESPONDIDA → pasos + fuentes → calificar
      → SIN_RESULTADOS → aviso
      → ERROR → reintentar
```

### Flujo de conocimiento

```text
Conocimiento
  → Nuevo artículo (admin)
  → Guardar → reindexación solicitada
  → Detalle → verificar → elegible
  → Asistente lo usa como fuente
  → Desactivar → deja de ser fuente
```

### Flujo de análisis

```text
Dashboard
  → filtros (fecha, categoría, prioridad)
  → GET /api/analitica/dashboard
  → tarjetas + gráficos
  → Analítica para el detalle por KPI
```
