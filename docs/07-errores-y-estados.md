# 07 · Manejo de errores y estados

> **Principio:** todo fallo tiene un lugar, un mensaje y una salida. Nada de `alert()`, nada de errores silenciosos.

---

## 1. Los tres niveles

| Nivel | Cuándo | Dónde se resuelve | UI |
|---|---|---|---|
| Red / cliente | Sin conexión, timeout, JSON inválido | `api/client.js` | Banner global |
| Backend | Respuesta 4xx/5xx con `error.code` | `handleError()` | Inline, toast, banner o pantalla |
| Render | Excepción al pintar | `app.js` | ErrorState / recarga |

---

## 2. `ApiError`

```js
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;   // 0 = red, 4xx, 5xx
    this.code = code;       // código estable
    this.details = details; // solo dev
  }
  get esRed() { return this.status === 0; }
  get esServidor() { return this.status >= 500; }
  get esValidacion() { return this.status === 400; }
}
```

Reglas:

- Se programa contra `code`, nunca contra `message`.
- `details` no se muestra al usuario final.
- Un error que no sea `ApiError` se normaliza a `ERROR_INTERNO`.

---

## 3. `handleError`

```js
// api/errors.js (conceptual)
export function handleError(err, ctx = {}) {
  const api = normalizar(err);

  if (api.esRed) return mostrarBanner("RED_NO_DISPONIBLE", { reintentar: ctx.retry });
  if (api.code === "DB_NO_DISPONIBLE") return mostrarBanner("DB_NO_DISPONIBLE", { reintentar: ctx.retry });
  if (api.status === 401) return redirigirLogin();
  if (api.status === 403) return navegar("/403");
  if (api.status === 404 && ctx.recurso) return estadoNoEncontrado(ctx.recurso);
  if (api.esValidacion) return inline(ctx.form, api.details) ?? toast(api.message);
  if (api.status === 409) return toast(api.message, { tipo: "warning", recargar: true });
  if (api.status === 413) return inline(ctx.form, { general: "El contenido es demasiado grande." });
  if (api.status === 502 || api.status === 504) return panelError(ctx.panel, api, { reintentar: ctx.retry });
  return errorState(ctx.panel, api, { reintentar: ctx.retry });
}
```

El contexto decide **dónde** se pinta. El error no decide solo.

---

## 4. Matriz de decisión

| Situación | Componente | ¿Reintentar? | ¿Bloquea? |
|---|---|---|---|
| Sin conexión | Banner global | Sí | No (mantiene datos visibles) |
| 503 `DB_NO_DISPONIBLE` | Banner global | Sí | No |
| 400 `VALIDACION_FALLIDA` | Inline por campo | No | Sí (formulario) |
| 400 `DESCRIPCION_VACIA` | Inline asistente | No | No |
| 400 `CATEGORIA_INEXISTENTE` | Inline select | No | Sí |
| 401 | Redirect login | — | Sí |
| 403 | Pantalla `/403` | No | Sí |
| 404 ruta | Pantalla `/404` | No | Sí |
| 404 recurso | `EstadoNoEncontrado` | No | Solo la página |
| 409 | Toast + recargar | No | No |
| 413 | Inline general | No | Sí |
| 502 asistente | Panel del asistente | Sí | Solo el panel |
| 502 reindexación | Aviso no bloqueante | Sí (botón) | No |
| 504 | Panel | Sí | Solo el panel |
| 500 | ErrorState | Sí | Sí |
| Error de render | Pantalla de error | Recargar | Sí |

---

## 5. Estados de una vista con datos

Toda página implementa los cuatro:

```text
loading → skeleton con la forma del contenido
empty   → mensaje + acción (crear, limpiar filtros)
error   → ErrorState con código, mensaje y Reintentar
data    → contenido
```

### `LoadingState`

- Skeletons con las medidas reales para evitar saltos.
- `aria-busy="true"` en el contenedor.
- Nunca un spinner de pantalla completa si ya hay layout.

### `EmptyState`

| Caso | Mensaje | Acción |
|---|---|---|
| Sin incidentes | "Aún no hay incidentes registrados" | Nuevo incidente |
| Filtros sin resultados | "No hay resultados con estos filtros" | Limpiar filtros |
| Sin artículos | "La base de conocimiento está vacía" | Nuevo artículo (admin) |
| Sin asistencias | "Este incidente no tiene consultas al asistente" | Ir a Asistente |
| Sin datos analíticos | "No hay datos en el rango seleccionado" | Limpiar fechas |
| `SIN_RESULTADOS` | "No encontramos artículos suficientemente relevantes" | Reformular |
| Búsqueda vacía | "No se encontraron artículos para 'x'" | Limpiar |

`SIN_RESULTADOS` **no** es error: usa estilo informativo, sin rojo.

### `ErrorState`

```text
┌──────────────────────────────────────┐
│ ⚠ No pudimos cargar la información    │
│ Código: ERROR_INTERNO                │
│ [Reintentar]                         │
└──────────────────────────────────────┘
```

- Muestra `code` solo si es útil para soporte.
- En producción no muestra `details` ni stack.
- `role="alert"` solo si es crítico; si no, `aria-live="polite"`.

---

## 6. Toasts

| Uso | Duración | Cierre |
|---|---|---|
| Éxito ("Incidente creado") | 4 s | Manual + auto |
| Error recuperable | 6 s | Manual |
| Aviso (reindexación fallida) | Persistente hasta acción | Manual |
| Sesión expirada | 4 s | Auto + redirect |

- Máximo 3 visibles; cola FIFO.
- `aria-live="polite"`, `role="status"`.
- No se usa toast para errores de validación de formulario.

---

## 7. Reintentos

| Operación | Auto | Manual |
|---|---|---|
| `GET` dashboard/lista | No | Botón |
| `GET` detalle | No | Botón |
| `POST` incidente | No | Reenviar con confirmación |
| `POST` consulta asistente | No | Reintentar (crea otra consulta) |
| `POST` calificación | No | Reintentar (upsert) |
| Reindexación | No | Botón |

Nunca reintentar automáticamente un `POST` no idempotente.

Timeouts:

| Llamada | Timeout UI |
|---|---|
| CRUD | 30 s |
| Asistente | 45 s |
| Reindexación | 60 s |

---

## 8. Doble envío

- El botón se deshabilita al enviar y muestra spinner.
- Se mantiene un `submitting` por formulario.
- Si la petición tarda más que el timeout, se ofrece verificar antes de reenviar.
- Para calificación e incidente se muestra "No cierres esta ventana".

---

## 9. 404 y 403

### 404 de ruta

- Pantalla completa dentro del AppShell.
- CTA "Ir al dashboard" y "Volver atrás".
- Se registra la URL en consola solo en desarrollo.

### 404 de recurso

- No redirige.
- Estado dentro de la página con "Volver al listado".
- Conserva el layout y la navegación.

### 403

- Pantalla con explicación del rol requerido.
- Botón "Volver al dashboard".
- No muestra datos de la sección protegida.

---

## 10. Sin conexión

- Banner persistente en la parte superior del contenido.
- Se detecta con `navigator.onLine` + fallo de `fetch`.
- Al recuperar, el banner desaparece y se ofrece "Recargar datos".
- No se pierde el formulario en curso.

---

## 11. Accesibilidad de errores

1. El primer campo inválido recibe el foco.
2. Cada input tiene `aria-invalid` y `aria-describedby` al mensaje.
3. El resumen de errores del formulario usa `role="alert"`.
4. Los toasts no roban el foco.
5. El color nunca es el único indicador: badge + texto.
6. Los mensajes son específicos ("El título debe tener al menos 5 caracteres"), no "Error".

---

## 12. Copys base

| Código | Mensaje |
|---|---|
| `RED_NO_DISPONIBLE` | "No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo." |
| `DB_NO_DISPONIBLE` | "El servicio no está disponible en este momento." |
| `VALIDACION_FALLIDA` | "Revisa los campos marcados." |
| `DESCRIPCION_VACIA` | "Escribe una descripción del problema." |
| `INCIDENTE_NO_ENCONTRADO` | "No encontramos este incidente." |
| `ARTICULO_NO_ENCONTRADO` | "No encontramos este artículo." |
| `ASISTENTE_NO_DISPONIBLE` | "El asistente no está disponible. Inténtalo más tarde." |
| `N8N_TIMEOUT` | "El asistente tardó demasiado. Inténtalo de nuevo." |
| `REINDEXACION_FALLIDA` | "Se guardó el artículo, pero no se pudo indexar." |
| `ERROR_INTERNO` | "Ocurrió un error inesperado. Inténtalo de nuevo." |

Los copys viven en `constants/textos.js`; no se duplican en las páginas.

---

## 13. Logging

- En desarrollo: `console.error` con `status`, `code` y `details`.
- En producción: sin `console` de datos sensibles.
- No se registra la descripción del incidente ni el texto de la respuesta.
- Si se integra un servicio de errores, se envía `code` y ruta, nunca el payload completo.
