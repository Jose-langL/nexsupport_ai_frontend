# 14 · Convenciones

---

## 1. Código

| Tema | Regla |
|---|---|
| Módulos | ESM (`import`/`export`) |
| Variables | `camelCase` |
| Constantes | `UPPER_SNAKE_CASE` |
| Archivos | `kebab-case` |
| Booleanos | prefijo `es`/`tiene`/`puede` |
| Funciones | verbo + sustantivo (`listarIncidentes`) |
| Sin `var` | usar `const` por defecto, `let` si muta |
| Igualdad | `===` |
| Async | `async/await`, nunca `.then` anidado |
| Errores | `throw new ApiError(...)` |
| DOM | `textContent` o `escapeHtml`, nunca `innerHTML` con datos |
| Estilos | clases y tokens, sin estilos inline |
| Imports | rutas relativas cortas o alias `@/` |

### Formato

- Prettier: 2 espacios, comillas dobles, punto y coma, ancho 100.
- ESLint: `no-unused-vars`, `no-console` (excepto `warn`/`error`), `eqeqeq`.
- Sin `any` (no hay TS en el MVP).

---

## 2. Estructura de una feature

```text
features/<dominio>/
├── <pantalla>.page.js     # composición y estado
├── <bloque>.js            # subcomponentes de la feature
└── (sin api propia)        # la API vive en src/api/
```

Reglas:

1. Una feature no importa de otra feature.
2. Si dos features necesitan lo mismo, sube a `components/` o `utils/`.
3. La página no hace `fetch`; llama a `api/`.
4. La página no formatea fechas a mano; usa `utils/fechas.js`.

---

## 3. Git

### Ramas

```text
main
└── feat/frontend-incidentes
└── feat/frontend-asistente
└── fix/frontend-error-404
└── docs/frontend-pantallas
```

### Commits

Formato obligatorio:

```text
feat(<pantalla>): <explicación>
fix(<pantalla>): <explicación>
docs(<tema>): <explicación>
test(<tema>): <explicación>
refactor(<tema>): <explicación>
```

Ejemplos:

```text
feat(incidentes): agregar listado con filtros y paginación
feat(asistente): mostrar fuentes con similitud
fix(dashboard): evitar cálculo local de porcentajes
docs(pantallas): documentar flujo de calificación
```

Reglas:

- Un commit = un cambio lógico.
- Sin commits gigantes de "avance".
- El mensaje explica el **qué** y el **por qué**, no el archivo.
- No se commitea `.env`, `node_modules`, `dist` ni capturas pesadas.

---

## 4. Pull Request

Plantilla:

```md
## Qué cambia
- …

## Pantalla(s)
- F-04 / F-07

## Cómo probar
1. …
2. …

## Checklist
- [ ] loading/empty/error/data
- [ ] teclado
- [ ] sin innerHTML con datos
- [ ] sin fetch fuera de api/
- [ ] tests
- [ ] docs actualizadas
```

Revisión:

- Al menos una persona distinta.
- No se aprueba con pruebas rojas.
- No se aprueba con `console.log` de datos.
- No se aprueba si introduce un endpoint inexistente sin registrar el bloqueo.

---

## 5. Documentación

- Todo cambio de contrato se refleja en `06-contrato-api.md`.
- Todo bloqueo nuevo se registra en `13-bloqueos-backend.md`.
- Toda pantalla nueva se añade a `04-pantallas.md` y al README.
- Los wireframes se actualizan si cambia la jerarquía.

---

## 6. Seguridad

1. No se versionan secretos.
2. `VITE_*` es público: solo `VITE_API_URL`.
3. No se muestran `details` internos en producción.
4. No se registra la descripción del incidente ni la respuesta de la IA en logs.
5. No se usa `eval`, `new Function` ni HTML dinámico sin escapar.
6. Los enlaces externos llevan `rel="noopener noreferrer"`.

---

## 7. Uso de IA

- Registrar en `AI_USAGE.md` (o el documento del equipo) qué se generó con IA y qué se revisó.
- El código generado se revisa, se prueba y se adapta; no se acepta a ciegas.
- No se pegan claves, datos personales ni respuestas reales en prompts.
- La documentación generada se contrasta con el contrato del backend.

---

## 8. Accesibilidad en cada PR

- [ ] Etiquetas en formularios.
- [ ] Foco visible.
- [ ] `aria-live` donde corresponde.
- [ ] Sin color como único indicador.
- [ ] Probado con teclado.

---

## 9. Rendimiento en cada PR

- [ ] No se añade una librería sin justificar.
- [ ] Chart.js solo en rutas de gráficos.
- [ ] No se hacen peticiones duplicadas.
- [ ] Los listados están paginados.

---

## 10. Definition of Done (resumen)

Una tarea está lista cuando:

1. Cumple su criterio de aceptación.
2. Tiene los 4 estados.
3. Es accesible.
4. Tiene prueba.
5. Pasa lint y build.
6. Está documentada.
7. Fue revisada.
