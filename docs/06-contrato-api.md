# 06 · Contrato de API consumido

> **Base URL desarrollo:** `http://localhost:3000/api`
> **Base URL producción:** `/api` (mismo origen, proxy Nginx)
> **Fuente de verdad:** `../nexsupport_ai_backend/docs/api-contract.md`.
> Si este documento y el backend difieren, **manda el backend** y se corrige aquí.

---

## 1. Convenciones

| Tema | Regla |
|---|---|
| Formato | JSON UTF-8 |
| Content-Type | `application/json` |
| Fechas | ISO-8601 (`2026-11-28T14:30:00.000Z`) |
| IDs | Enteros positivos |
| Campos | `camelCase` |
| Éxito | `{ "data": ... }` |
| Listas | `{ "data": [...], "paginacion": { page, limit, total, totalPaginas } }` |
| Error | `{ "error": { "code", "message", "details"? } }` |
| Paginación | `page >= 1`, `limit` 1–100, defaults 1 y 20 |
| Auth | **No implementada** en el backend actual |

---

## 2. Endpoints disponibles

### 2.1 Salud

#### `GET /api/health`

| Uso frontend | Footer/estado global |
|---|---|

**200**

```json
{
  "data": {
    "status": "ok",
    "database": "ok",
    "uptimeSegundos": 42,
    "timestamp": "2026-11-28T14:30:00.000Z"
  }
}
```

**503** `DB_NO_DISPONIBLE`.

---

### 2.2 Incidentes

#### `POST /api/incidentes`

**Body**

```json
{
  "titulo": "Sin acceso a la red corporativa",
  "descripcion": "El usuario no puede acceder a los recursos internos.",
  "categoriaId": 1,
  "prioridad": "ALTA",
  "usuarioId": 2
}
```

**201:** DTO del incidente con `categoria` y `usuario` anidados.
**Errores:** `400 VALIDACION_FALLIDA`, `400 CATEGORIA_INEXISTENTE`, `400 USUARIO_INEXISTENTE`.

#### `GET /api/incidentes`

| Param | Tipo | Valores |
|---|---|---|
| `fechaInicio` | ISO date | `2026-10-01` |
| `fechaFin` | ISO date | inclusiva hasta 23:59:59.999 |
| `categoriaId` | int | — |
| `prioridad` | enum | `BAJA`, `MEDIA`, `ALTA`, `CRITICA` |
| `estado` | enum | `ABIERTO`, `EN_PROGRESO`, `RESUELTO`, `CERRADO` |
| `page` | int | ≥ 1 |
| `limit` | int | 1–100 |

**200:** lista + `paginacion`. **400** si el rango está invertido.

#### `GET /api/incidentes/:id`

**200:** incidente con `consultas[]` (pregunta, fecha, estado, respuesta con fuentes y calificaciones).
**404** `INCIDENTE_NO_ENCONTRADO`.

#### `PATCH /api/incidentes/:id/estado`

```json
{ "estado": "RESUELTO" }
```

- `RESUELTO`/`CERRADO` → asigna `fechaResolucion`.
- Reabrir → `fechaResolucion: null`.

**200:** incidente actualizado. **400**, **404**.

#### `GET /api/incidentes/:id/asistencias`

**200:** array de consultas con `consultaId`, `pregunta`, `fecha`, `estado`, `respuesta` (o `null`) y `calificaciones[]`.

---

### 2.3 Artículos

#### `POST /api/articulos`

```json
{
  "titulo": "...",
  "problema": "...",
  "sintomas": "...",
  "causa": "...",
  "solucion": "...",
  "activo": true,
  "verificado": true
}
```

**201:** `{ data, reindexacion }` con `contenidoHash` y `elegibleRag`.
`reindexacion`: `solicitada` | `fallida` | `no_requerida`.

#### `GET /api/articulos`

| Param | Tipo | Efecto |
|---|---|---|
| `soloElegibles` | bool | `activo && verificado` |
| `busqueda` | string | título, problema, síntomas |
| `page` / `limit` | int | paginación |

#### `GET /api/articulos/:id` · `PUT /api/articulos/:id`

`PUT` acepta los mismos campos del alta (opcionales) y recalcula hash. Devuelve `{ data, reindexacion }`.

#### `PATCH /api/articulos/:id/estado`

```json
{ "activo": false }
```

**200:** `{ data: { id, activo, verificado, elegibleRag }, reindexacion }`.

#### `POST /api/articulos/reindexar`

```json
{ "articuloId": 15, "motivo": "manual" }
```

Ambos opcionales. **202:** `{ estado: "SOLICITADA", resultado: { indexados, omitidos, fallidos } }`.
**502** `REINDEXACION_FALLIDA`.

---

### 2.4 Asistente

#### `POST /api/asistente/consultar`

```json
{ "incidenteId": 3, "descripcion": "La VPN conecta pero no resuelve nombres internos." }
```

**200 — RESPONDIDA**

```json
{
  "data": {
    "consultaId": 6,
    "respuestaId": 4,
    "estado": "RESPONDIDA",
    "solucionSugerida": "...",
    "pasos": ["...", "..."],
    "fuentes": [
      { "articuloId": 1, "titulo": "...", "similitud": 0.91 }
    ]
  }
}
```

**200 — SIN_RESULTADOS**

```json
{
  "data": {
    "consultaId": 7,
    "estado": "SIN_RESULTADOS",
    "solucionSugerida": null,
    "pasos": [],
    "fuentes": []
  }
}
```

**Errores**

| HTTP | code |
|---|---|
| 400 | `DESCRIPCION_VACIA` |
| 404 | `INCIDENTE_NO_ENCONTRADO` |
| 502 | `ASISTENTE_NO_DISPONIBLE`, `N8N_RESPUESTA_INVALIDA`, `ASISTENTE_ERROR`, `ASISTENTE_SIN_TEXTO` |
| 504 | `N8N_TIMEOUT` |

---

### 2.5 Calificaciones

#### `POST /api/respuestas/:id/calificaciones`

```json
{ "puntuacion": 5, "comentario": "Resolvió el problema." }
```

**201:** `{ id, respuestaId, puntuacion, comentario, fecha }`.
**Errores:** `400 VALIDACION_FALLIDA` (1–5 entero), `404 RESPUESTA_NO_ENCONTRADA`.
Es un **upsert** por `(usuario_id, respuesta_id)`: repetir actualiza.

---

### 2.6 Analítica

Todos aceptan `fechaInicio`, `fechaFin`, `categoriaId`, `prioridad`.

#### `GET /api/analitica/resumen`

```json
{
  "data": {
    "total": 40, "abiertos": 8, "enProgreso": 8,
    "resueltos": 16, "cerrados": 8,
    "porcentajeResolucion": 60, "promedioHoras": 23.4,
    "porEstado": [{ "estado": "RESUELTO", "total": 16 }],
    "porPrioridad": [{ "prioridad": "ALTA", "total": 10 }]
  }
}
```

#### `GET /api/analitica/tendencia-semanal`

```json
{ "data": [{ "semana": "2026-10-05", "total": 5 }] }
```

#### `GET /api/analitica/por-categoria`

```json
{ "data": [{ "categoriaId": 1, "categoria": "Conectividad", "total": 10, "porcentaje": 25 }] }
```

#### `GET /api/analitica/rag`

```json
{ "data": [{ "estado": "RESPONDIDA", "total": 3, "porcentaje": 60 }] }
```

#### `GET /api/analitica/calificaciones`

```json
{
  "data": {
    "total": 2, "promedio": 4.5,
    "histograma": [{ "puntuacion": 1, "total": 0 }]
  }
}
```

#### `GET /api/analitica/dashboard`

Devuelve `{ resumen, porCategoria, tendenciaSemanal, efectividadRag, calificaciones }` en una sola respuesta.

---

## 3. Códigos de error estables

| HTTP | code | Tratamiento frontend |
|---|---|---|
| 400 | `VALIDACION_FALLIDA` | inline por campo |
| 400 | `DESCRIPCION_VACIA` | inline asistente |
| 400 | `CATEGORIA_INEXISTENTE` | inline formulario |
| 400 | `USUARIO_INEXISTENTE` | inline formulario |
| 400 | `JSON_INVALIDO` | toast |
| 404 | `RUTA_NO_ENCONTRADA` | pantalla 404 |
| 404 | `INCIDENTE_NO_ENCONTRADO` | estado en página |
| 404 | `ARTICULO_NO_ENCONTRADO` | estado en página |
| 404 | `RESPUESTA_NO_ENCONTRADA` | toast/modal |
| 409 | `REGISTRO_DUPLICADO` | toast + recargar |
| 409 | `REFERENCIA_INVALIDA` | inline |
| 413 | `CUERPO_DEMASIADO_GRANDE` | inline |
| 502 | `N8N_RESPUESTA_INVALIDA` | panel asistente |
| 502 | `ASISTENTE_NO_DISPONIBLE` | panel asistente |
| 502 | `ASISTENTE_ERROR` | panel asistente |
| 502 | `ASISTENTE_SIN_TEXTO` | panel asistente |
| 502 | `REINDEXACION_FALLIDA` | aviso no bloqueante |
| 503 | `DB_NO_DISPONIBLE` | banner global |
| 504 | `N8N_TIMEOUT` | panel asistente |
| 500 | `ERROR_INTERNO` | ErrorState |
| — | `RED_NO_DISPONIBLE` (cliente) | banner global |

---

## 4. DTOs que usa el frontend

```ts
// Solo como documentación; el código es JS.
type EstadoIncidente = "ABIERTO" | "EN_PROGRESO" | "RESUELTO" | "CERRADO";
type Prioridad = "BAJA" | "MEDIA" | "ALTA" | "CRITICA";
type EstadoConsulta = "PENDIENTE" | "RESPONDIDA" | "SIN_RESULTADOS" | "ERROR";
type Rol = "ADMINISTRADOR" | "USUARIO";

interface Incidente {
  id: number;
  titulo: string;
  descripcion: string;
  categoriaId: number;
  categoria: { id: number; nombre: string };
  prioridad: Prioridad;
  estado: EstadoIncidente;
  fechaCreacion: string;
  fechaResolucion: string | null;
  usuarioId: number;
  usuario?: { id: number; nombre: string; area?: string };
}

interface Fuente { articuloId: number; titulo: string; similitud: number; }

interface ConsultaAsistente {
  consultaId: number;
  respuestaId?: number;
  estado: EstadoConsulta;
  solucionSugerida: string | null;
  pasos: string[];
  fuentes: Fuente[];
}

interface RespuestaHistorial {
  respuestaId: number;
  texto: string;
  fecha: string;
  fuentes: Fuente[];
  calificaciones: { id: number; puntuacion: number; comentario: string | null; fecha: string }[];
}
```

---

## 5. Endpoints propuestos (aún no existen)

> Se documentan para que el frontend avance y para pedirlos al backend. **No se usan sin confirmación.**

| Método | Ruta | Uso | Prioridad |
|---|---|---|---|
| POST | `/api/auth/login` | Login | Alta |
| POST | `/api/auth/logout` | Cerrar sesión | Alta |
| GET | `/api/auth/me` | Sesión actual | Alta |
| GET | `/api/categorias` | Selects y filtros | Alta |
| POST | `/api/categorias` | Admin | Baja |
| GET | `/api/usuarios?soloActivos=` | Responsable | Alta |
| POST | `/api/usuarios` | Admin | Baja |
| GET | `/api/areas` | Perfil y admin | Media |
| GET | `/api/incidentes/:id/similares` | Pestaña opcional | Baja |

Contratos sugeridos completos en `13-bloqueos-backend.md`.

---

## 6. Reglas de consumo

1. **Nunca** construir URLs a n8n/Qdrant/Gemini.
2. Toda petición pasa por `api/client.js` con timeout (30 s; asistente 45 s).
3. `page` y `limit` siempre presentes en listados.
4. `fechaFin` se envía como `YYYY-MM-DD`; el backend la hace inclusiva.
5. No enviar `usuarioId` desde el formulario cuando exista auth; se toma del token.
6. No cachear respuestas del asistente: cada consulta es una fila nueva.
7. No reintentar `POST` no idempotentes (incidente, consulta, calificación) sin confirmación.
