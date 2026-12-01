# 08 · Componentes

> **Regla:** un componente compartido no conoce ninguna feature. Si necesita datos de incidentes, recibe props.
> **Convención:** funciones que devuelven HTML; eventos por `data-action` y delegación.

---

## 1. Layout

| Componente | Responsabilidad | Estados | Usado en |
|---|---|---|---|
| `app-shell.js` | Marco con topbar, sidebar, outlet, banner y toasts | sesión, drawer abierto | Todas las privadas |
| `topbar.js` | Menú móvil, marca, breadcrumb, usuario | menú abierto | AppShell |
| `sidebar.js` | Navegación por rol | ítem activo | AppShell |
| `breadcrumbs.js` | Ruta jerárquica | — | PageHeader |

### AppShell

```text
<x-app-shell>
  <topbar>
  <sidebar>
  <banner>        (solo si hay error global)
  <main id="outlet">
  <toast-host>
</x-app-shell>
```

- `aria-expanded` en el botón de menú.
- Foco atrapado en el drawer móvil.
- `main` con `tabindex="-1"` para saltar tras navegar.

---

## 2. UI base

| Componente | Variantes | Accesibilidad |
|---|---|---|
| `button.js` | primary, secondary, ghost, danger, icon | `disabled`, `aria-busy`, foco visible |
| `input.js` | text, email, number | `label`, `aria-invalid`, `aria-describedby` |
| `select.js` | simple | label + opción vacía "Selecciona…" |
| `textarea.js` | con contador | `maxlength`, contador `aria-live="polite"` |
| `switch.js` | activo/inactivo | `role="switch"`, `aria-checked` |
| `modal.js` | confirmación, formulario | `role="dialog"`, `aria-modal`, foco atrapado, `Esc` |
| `tabs.js` | — | `role="tablist"`, flechas, `aria-selected` |
| `toast.js` | success, error, warning, info | `role="status"`, `aria-live` |
| `badge.js` | neutral, success, warning, danger, info | texto + color |
| `spinner.js` | sm, md | `aria-hidden`, texto oculto |
| `skeleton.js` | línea, bloque, tarjeta | `aria-hidden` |
| `pagination.js` | — | `nav aria-label="Paginación"` |

### Reglas de formulario

1. Todo input tiene `<label for>`.
2. El mensaje de error va en `<p id="error-x">` enlazado por `aria-describedby`.
3. Los obligatorios llevan `required` y `aria-required`.
4. No se usa `placeholder` como etiqueta.
5. El botón de envío se deshabilita durante el envío.

---

## 3. Datos

| Componente | Responsabilidad | Estados |
|---|---|---|
| `data-table.js` | Tabla semántica con columnas configurables | loading, empty, error, data |
| `filters-bar.js` | Filtros compartidos + limpiar | — |
| `empty-state.js` | Mensaje + CTA | informativo, búsqueda, sin permisos |
| `error-state.js` | Código, mensaje, reintentar | — |
| `confirm-dialog.js` | Confirmar acción destructiva o de cierre | — |

### DataTable

```text
<table>
  <caption class="sr-only">Listado de incidentes</caption>
  <thead> … </thead>
  <tbody> filas </tbody>
</table>
```

- La fila completa es clicable, pero también hay un enlace real en la primera celda.
- `scope="col"` en cabeceras.
- En móvil se transforma en tarjetas (misma información).
- Orden: el backend define; la UI no reordena el listado paginado.

### FiltersBar

Campos compartidos: `fechaInicio`, `fechaFin`, `categoriaId`, `prioridad`, `estado`.
- Se sincroniza con la URL.
- `fechaInicio > fechaFin` se bloquea con mensaje.
- Botón "Limpiar" deja solo la ruta base.

---

## 4. Dominio

| Componente | Entrada | Salida visual |
|---|---|---|
| `estado-badge.js` | `ABIERTO`… | Badge con color y texto |
| `prioridad-badge.js` | `BAJA`… | Badge con color/intensidad |
| `consulta-estado-badge.js` | `PENDIENTE`… | Badge + icono |
| `fuente-card.js` | `{ articuloId, titulo, similitud }` | Tarjeta con enlace y % |
| `star-rating.js` | valor 1–5, editable | Estrellas accesibles |
| `article-status.js` | `{ activo, verificado }` | "Elegible" / "Sin verificar" / "Inactivo" |

### Colores semánticos

| Estado | Tono | Uso |
|---|---|---|
| `ABIERTO` | azul | En curso |
| `EN_PROGRESO` | ámbar | Atención |
| `RESUELTO` | verde | Cerrado operativamente |
| `CERRADO` | gris | Archivado |
| `PENDIENTE` | azul | Procesando |
| `RESPONDIDA` | verde | Éxito |
| `SIN_RESULTADOS` | ámbar | Informativo |
| `ERROR` | rojo | Fallo |

Nunca solo color: siempre texto.

### StarRating

```html
<div role="radiogroup" aria-label="Calificación de 1 a 5">
  <button role="radio" aria-checked="false" aria-label="1 estrella">★</button>
  …
</div>
```

- Flechas para moverse, `Enter`/`Espacio` para elegir.
- Muestra el valor textual ("4 de 5").

---

## 5. Gráficos

| Componente | Tipo | Datos |
|---|---|---|
| `chart-wrapper.js` | Contenedor + título + tabla accesible | — |
| `line-chart.js` | Línea | `tendenciaSemanal` |
| `bar-chart.js` | Barras horizontales | `porCategoria`, `porEstado` |
| `donut-chart.js` | Dona | `efectividadRag`, `porPrioridad` |
| `histogram.js` | Barras 1–5 | `calificaciones.histograma` |

Reglas:

1. Chart.js se importa de forma diferida.
2. Cada gráfico tiene `<table class="sr-only">` o resumen textual con los mismos valores.
3. No se calculan porcentajes: se usa `porcentaje` del backend.
4. Si un valor es `null`, se muestra "sin datos" en la tabla y se omite el punto.
5. Colores con contraste ≥ 3:1 para elementos gráficos.

---

## 6. Composición por pantalla

| Pantalla | Componentes principales |
|---|---|
| Login | input, button, error inline |
| Dashboard | filters-bar, kpi-card, chart-wrapper, line/bar/donut/histogram |
| Incidentes list | filters-bar, data-table, badges, pagination |
| Incidente form | input, textarea, select, button, error inline |
| Incidente detalle | badges, tabs, description, estado selector |
| Asistente | textarea, button, source cards, star-rating, error panel |
| Historial | timeline, badges, source cards |
| Conocimiento list | filters-bar, data-table, article-status, pagination |
| Artículo form | input, textarea, switch, alert |
| Artículo detalle | badges, switch, reindex panel, modal |
| Analítica | tabs, chart-wrapper, data-table |
| Admin | data-table, modal, form |
| 404/403 | empty-state, button |

---

## 7. Convenciones de implementación

```js
// components/ui/button.js
export function Button({ label, variant = "primary", type = "button", action, disabled = false }) {
  return `
    <button
      type="${type}"
      class="btn btn--${variant}"
      data-action="${action ?? ""}"
      ${disabled ? "disabled" : ""}
    >${escapeHtml(label)}</button>
  `;
}
```

- Sin estilos inline.
- Clases con prefijo del componente (`btn`, `badge`, `table`).
- `data-action` para delegación de eventos.
- Todo texto dinámico pasa por `escapeHtml` o `textContent`.
- Los componentes no leen `location` ni `fetch`.

---

## 8. Checklist de un componente nuevo

- [ ] Tiene un solo propósito.
- [ ] No importa de `features/`.
- [ ] Soporta teclado.
- [ ] Tiene estado `disabled`/`loading` si aplica.
- [ ] Usa tokens de `styles/tokens.css`.
- [ ] Tiene prueba unitaria o de componente.
- [ ] Está documentado en esta tabla.
