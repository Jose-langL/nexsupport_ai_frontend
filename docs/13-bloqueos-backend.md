# 13 · Bloqueos del backend y contratos propuestos

> **Regla:** este documento no inventa funcionalidad existente. Separa lo que **ya está** de lo que **falta**, y propone contratos para desbloquear el frontend.
> Los contratos propuestos **no están aprobados** hasta que el backend los implemente.

---

## 1. Resumen de bloqueos

| ID | Bloqueo | Pantallas afectadas | Severidad | Workaround |
|---|---|---|---|---|
| BL-01 | No hay endpoints de autenticación | F-01, F-09, F-17, guards | Alta | Adaptador mock |
| BL-02 | No hay catálogo de categorías | F-04, F-05, F-14 | Alta | Datos temporales |
| BL-03 | No hay catálogo de usuarios | F-05, F-15 | Alta | Datos temporales |
| BL-04 | No hay catálogo de áreas | F-15, F-16, F-17 | Media | Datos temporales |
| BL-05 | No hay endpoint de casos similares | F-06 (pestaña) | Baja | No se implementa |
| BL-06 | No se expone estado de indexación | F-12 | Media | Solo resultado de reindexar |
| BL-07 | `usuarioId`/`autorId` vienen del body | F-05, F-11 | Alta | Enviar sesión cuando exista |
| BL-08 | Roles no aplicados en backend | Admin, conocimiento | Alta | Ocultar en UI + documentar |
| BL-09 | Calificación sin auth | F-09 | Alta | Deshabilitar sin sesión |
| BL-10 | Sin endpoint de perfil | F-17 | Media | Usar datos de sesión |

---

## 2. Detalle

### BL-01 · Autenticación

**Qué falta:** `login`, `logout`, `me`, expiración y autorización por rol. El esquema ya tiene `password_hash`, `rol`, `activo` y `area_id`, pero no hay ruta.

**Impacto:** sin login no se sabe quién crea un incidente, ni quién califica, ni se puede proteger `/administracion`.

**Workaround MVP:** pantalla real + `auth.api.js` con adaptador mock; sesión en memoria. Nunca hardcodear contraseñas en producción.

**Contrato propuesto**

```http
POST /api/auth/login
Content-Type: application/json

{ "correo": "ana.morales@example.com", "password": "..." }
```

```json
{
  "data": {
    "usuario": {
      "id": 1,
      "nombre": "Ana Morales",
      "correo": "ana.morales@example.com",
      "rol": "ADMINISTRADOR",
      "activo": true,
      "area": { "id": 1, "nombre": "TI" }
    },
    "token": "…",
    "expiraEn": "2026-12-01T00:00:00.000Z"
  }
}
```

Errores: `401 CREDENCIALES_INVALIDAS`, `403 USUARIO_INACTIVO`, `403 AREA_INACTIVA`.

```http
GET /api/auth/me        → { "data": { "usuario": { … } } }
POST /api/auth/logout   → 204
```

**Decisión pendiente:** JWT en `Authorization` vs cookie `HttpOnly` + `SameSite`. El frontend soporta ambas; si es cookie, no guarda token.

---

### BL-02 · Categorías

**Qué falta:** `GET/POST /api/categorias` (el esquema y el seed ya tienen 5 categorías).

**Impacto:** los selects de filtros y alta no tienen fuente real.

**Contrato propuesto**

```http
GET /api/categorias
```

```json
{ "data": [{ "id": 1, "nombre": "Conectividad", "descripcion": "Redes, Wi-Fi, VPN" }] }
```

```http
POST /api/categorias          (ADMINISTRADOR)
{ "nombre": "Impresoras", "descripcion": "..." }
→ 201 { "data": { "id": 6, "nombre": "Impresoras" } }
```

Errores: `400 VALIDACION_FALLIDA`, `409 REGISTRO_DUPLICADO`.

**Workaround:** `constants/categorias.temp.js` con aviso visible "catálogo temporal".

---

### BL-03 · Usuarios

**Qué falta:** `GET /api/usuarios` (el seed tiene 8 usuarios con rol y área).

**Impacto:** el select de responsable y la pantalla F-15.

**Contrato propuesto**

```http
GET /api/usuarios?soloActivos=true&areaId=1&page=1&limit=20
```

```json
{
  "data": [{
    "id": 2,
    "nombre": "Luis Pérez",
    "correo": "luis.perez@example.com",
    "rol": "ADMINISTRADOR",
    "activo": true,
    "area": { "id": 1, "nombre": "TI" }
  }],
  "paginacion": { "page": 1, "limit": 20, "total": 8, "totalPaginas": 1 }
}
```

Nunca devuelve `password_hash`.

```http
POST  /api/usuarios        (ADMINISTRADOR)
PATCH /api/usuarios/:id    (ADMINISTRADOR)  // rol, areaId, activo
```

---

### BL-04 · Áreas

**Qué falta:** `GET /api/areas` (el esquema ya tiene `areas`).

**Contrato propuesto**

```http
GET /api/areas?soloActivas=true
```

```json
{ "data": [{ "id": 1, "nombre": "TI", "descripcion": null, "activo": true }] }
```

---

### BL-05 · Casos similares

**Qué falta:** `GET /api/incidentes/:id/similares`. Es una decisión de equipo, no un requisito literal.

**Contrato propuesto**

```http
GET /api/incidentes/3/similares
```

```json
{
  "data": [
    { "incidenteId": 12, "titulo": "DNS no resuelve dominio interno", "estado": "CERRADO", "similitud": 0.88 }
  ]
}
```

**Workaround:** la pestaña no se implementa en el MVP.

---

### BL-06 · Estado de indexación

**Qué falta:** el esquema tiene `indexado_en`, pero el contrato de artículos no lo expone.

**Impacto:** no se puede mostrar "indexado / pendiente" con certeza.

**Propuesta:** añadir `indexadoEn` al DTO de `GET /api/articulos/:id` y un indicador en el listado.

```json
{ "data": { "id": 15, "elegibleRag": true, "indexadoEn": "2026-11-28T14:40:00.000Z" } }
```

**Workaround:** mostrar solo el resultado de la última reindexación en la sesión.

---

### BL-07 · Identidad en el body

**Qué falta:** `POST /api/incidentes` recibe `usuarioId` y `POST /api/articulos` infiere el autor. Con auth, ambos deben salir del token.

**Impacto:** suplantación y datos inconsistentes.

**Propuesta:** el backend ignora `usuarioId` del body si hay sesión y usa el usuario autenticado. El frontend deja de enviarlo.

---

### BL-08 · Roles no aplicados

**Qué falta:** el backend no valida que un `USUARIO` no edite artículos o catálogos.

**Impacto:** ocultar botones no es seguridad.

**Propuesta:** middleware `requiereRol("ADMINISTRADOR")` en escritura de artículos y catálogos. Mientras tanto, se documenta como deuda y no se afirma que la UI sea segura.

---

### BL-09 · Calificación sin identidad

**Qué falta:** `POST /api/respuestas/:id/calificaciones` necesita `usuario_id`, que debe venir de la sesión.

**Impacto:** sin auth no se puede calificar de forma confiable.

**Propuesta:** tomar `usuario_id` del token y aplicar `UNIQUE (usuario_id, respuesta_id)`; repetir actualiza.

**Workaround:** deshabilitar la calificación sin sesión con explicación.

---

### BL-10 · Perfil

**Qué falta:** `GET /api/auth/me` (ver BL-01). Sin él, F-17 usa los datos de la sesión.

---

## 3. Contradicciones del backend que el frontend debe tolerar

| Tema | Situación | Decisión frontend |
|---|---|---|
| Nombre de calificación | `api-contract.md` usa `/calificaciones` (plural); T1 usa `/calificacion` | Usar `/calificaciones`; parametrizar en `api/asistente.api.js` |
| Unicidad de calificación | Documentos mencionan `UNIQUE(respuesta_id)` y `UNIQUE(usuario_id, respuesta_id)` | La UI soporta "crear o actualizar" |
| Estado de artículo | `activo` + `verificado` vs `estado` | Usar los dos booleanos del contrato actual |
| Filtros de fecha | `fecha_creacion` para incidentes; `consulta.fecha` para RAG | No mezclar semánticas en la UI |
| Semanas sin datos | El backend puede omitirlas | Mostrar "sin datos", no inventar cero |
| `/api/chat` vs `/api/asistente/consultar` | Nombres históricos | Usar `/api/asistente/consultar` |
| `/efectividad-rag` vs `/api/analitica/rag` | Nombres históricos | Usar `/api/analitica/rag` |

---

## 4. Qué puede avanzar sin bloqueos

| Módulo | Estado |
|---|---|
| Dashboard | ✅ Completo |
| Incidentes (listado, detalle, estado) | ✅ Salvo selects de catálogo |
| Asistente e historial | ✅ (n8n debe estar arriba) |
| Calificación | ⚠️ Sin identidad |
| Conocimiento | ✅ Salvo autor por sesión |
| Reindexación | ✅ |
| Analítica | ✅ |
| Admin | ❌ Sin endpoints |

---

## 5. Criterio para cerrar un bloqueo

Un bloqueo se considera resuelto cuando:

1. El endpoint existe y está documentado en `api-contract.md`.
2. El frontend tiene su función en `api/*.api.js` sin mock.
3. La pantalla deja de mostrar el aviso de "función pendiente".
4. Hay una prueba E2E que lo cubre.
5. Se actualiza este documento y `06-contrato-api.md`.
