# 09 · Diseño visual

> **Objetivo:** una interfaz sobria, legible y consistente, sin depender de un framework de UI. Todo se define con tokens.

---

## 1. Principios

1. **Claridad antes que decoración.** El dato y la acción principal mandan.
2. **Densidad controlada.** Tablas legibles, no hileras de 10 columnas.
3. **Estado siempre visible.** Badges, no solo color.
4. **Una acción primaria por pantalla.**
5. **Consistencia.** Mismos patrones de filtro, tabla, error y formulario.

---

## 2. Paleta

### Tokens base

```css
:root {
  /* Marca */
  --color-primary: #4f46e5;
  --color-primary-strong: #4338ca;
  --color-primary-soft: #eef2ff;

  /* Superficies */
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-surface-alt: #f1f5f9;
  --color-border: #e2e8f0;

  /* Texto */
  --color-text: #0f172a;
  --color-text-muted: #64748b;
  --color-text-inverse: #ffffff;

  /* Semánticos */
  --color-success: #15803d;
  --color-success-soft: #dcfce7;
  --color-warning: #b45309;
  --color-warning-soft: #fef3c7;
  --color-danger: #b91c1c;
  --color-danger-soft: #fee2e2;
  --color-info: #1d4ed8;
  --color-info-soft: #dbeafe;
}
```

### Estados

| Estado | Fondo | Texto | Borde |
|---|---|---|---|
| Abierto / Pendiente | `#dbeafe` | `#1e40af` | `#bfdbfe` |
| En progreso | `#fef3c7` | `#92400e` | `#fde68a` |
| Resuelto / Respondida | `#dcfce7` | `#166534` | `#bbf7d0` |
| Cerrado | `#e2e8f0` | `#475569` | `#cbd5e1` |
| Sin resultados | `#fef3c7` | `#92400e` | `#fde68a` |
| Error | `#fee2e2` | `#991b1b` | `#fecaca` |

### Prioridad

| Prioridad | Tratamiento |
|---|---|
| `BAJA` | Gris, sin relleno |
| `MEDIA` | Azul suave |
| `ALTA` | Ámbar |
| `CRITICA` | Rojo + icono |

> El color nunca va solo: siempre badge con texto.

---

## 3. Tipografía

```css
:root {
  --font-sans: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --text-xs: 0.75rem;   /* 12 */
  --text-sm: 0.875rem;  /* 14 */
  --text-md: 1rem;      /* 16 */
  --text-lg: 1.125rem;  /* 18 */
  --text-xl: 1.5rem;    /* 24 */
  --text-2xl: 2rem;     /* 32 */

  --leading-tight: 1.25;
  --leading-normal: 1.5;

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
}
```

| Uso | Token |
|---|---|
| Título de página | `--text-2xl`, 700 |
| Título de tarjeta | `--text-lg`, 600 |
| Cuerpo | `--text-md`, 400 |
| Etiqueta de campo | `--text-sm`, 500 |
| Metadato | `--text-sm`, 400, muted |
| Badge | `--text-xs`, 600 |
| Código/hash | `--font-mono`, `--text-sm` |

---

## 4. Espaciado y radios

```css
:root {
  --space-1: 0.25rem;  /* 4 */
  --space-2: 0.5rem;   /* 8 */
  --space-3: 0.75rem;  /* 12 */
  --space-4: 1rem;     /* 16 */
  --space-5: 1.5rem;   /* 24 */
  --space-6: 2rem;     /* 32 */
  --space-7: 3rem;     /* 48 */

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-full: 999px;

  --shadow-sm: 0 1px 2px rgb(15 23 42 / 0.06);
  --shadow-md: 0 8px 24px rgb(15 23 42 / 0.08);
}
```

Uso: separación entre secciones `--space-5`; padding de tarjeta `--space-4`; gap de formulario `--space-3`.

---

## 5. Layout

### AppShell

```css
.app-shell {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 56px 1fr;
  grid-template-areas:
    "topbar topbar"
    "sidebar main";
  min-height: 100vh;
}
```

- Sidebar fijo en desktop, drawer en < 1024 px.
- Contenido máximo `1200px`, centrado, padding lateral `--space-5`.
- Topbar sticky.

### Breakpoints

| Token | Ancho | Cambio |
|---|---|---|
| `sm` | 480 px | Formularios a una columna |
| `md` | 768 px | Tablas → tarjetas |
| `lg` | 1024 px | Sidebar visible |
| `xl` | 1280 px | Dashboard a 3 columnas |

---

## 6. Componentes visuales

### Botones

| Variante | Fondo | Texto | Uso |
|---|---|---|---|
| Primary | `--color-primary` | blanco | Acción principal |
| Secondary | superficie + borde | texto | Secundaria |
| Ghost | transparente | primary | Terciaria |
| Danger | `--color-danger` | blanco | Desactivar/cerrar |

Altura mínima 40 px; 44 px en móvil. Foco: `outline: 2px solid var(--color-primary); outline-offset: 2px`.

### Inputs

- Altura 40 px, borde `--color-border`, radio `--radius-sm`.
- Foco con borde primary + sombra suave.
- Error: borde danger + mensaje debajo.
- Ayuda: texto muted de 12 px.

### Tarjetas KPI

```text
┌────────────────────────────┐
│ Etiqueta                   │
│ 40                         │
│ +12% vs periodo anterior   │  ← solo si el backend lo da
└────────────────────────────┘
```

No se inventan variaciones porcentuales: si no vienen, no se muestran.

### Tablas

- Cabecera con fondo `--color-surface-alt`.
- Filas de 48 px, hover suave, separador 1 px.
- Números alineados a la derecha.
- Estado con badge.

---

## 7. Login

- Layout de dos columnas en desktop; una en móvil.
- Panel de marca con fondo `--color-primary` y patrón sutil.
- Formulario en tarjeta blanca, ancho máximo 400 px.
- Sin imágenes pesadas.

---

## 8. Iconografía

- SVG inline, 20×20 (16 en badges).
- Trazo 1.75.
- `aria-hidden="true"` si son decorativos; `aria-label` si son la única etiqueta.
- Set mínimo: dashboard, alerta, libro, chispa, gráfico, ajustes, usuario, salir, buscar, filtro, chevron, check, x, reintentar.

---

## 9. Accesibilidad

| Criterio | Implementación |
|---|---|
| Contraste texto | ≥ 4.5:1 |
| Contraste UI | ≥ 3:1 |
| Foco | visible en todos los interactivos |
| Teclado | orden lógico, sin trampas |
| Skip link | "Saltar al contenido" |
| Formularios | label + error asociado |
| Tablas | caption y `scope` |
| Gráficos | tabla o resumen textual |
| Movimiento | `prefers-reduced-motion` |
| Zoom | usable al 200 % |
| Idioma | `<html lang="es">` |

---

## 10. Modo oscuro (opcional)

Se implementa con `prefers-color-scheme` y tokens alternos. No es requisito del MVP; si se hace, no debe duplicar componentes, solo tokens.

---

## 11. Microcopy

- Voz activa y concreta: "Crear incidente", no "Enviar".
- Sin tecnicismos del backend: "No se pudo indexar", no "Flujo 1 falló".
- Fechas: `28 nov 2026, 14:30`.
- Similitud: `91 %`.
- Vacíos: explican qué hacer, no solo "No hay datos".
