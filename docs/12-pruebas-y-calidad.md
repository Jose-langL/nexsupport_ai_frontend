# 12 · Pruebas y calidad

---

## 1. Estrategia

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitaria | Vitest | `client.js`, `ApiError`, fechas, query, validaciones |
| Componente | Vitest + DOM | Formularios, badges, tabs, star-rating |
| E2E | Playwright | Flujos completos contra backend real o mock |
| Accesibilidad | axe-core + manual | Teclado, foco, contraste, ARIA |
| Rendimiento | Lighthouse | LCP, CLS, peso del bundle |
| Red | DevTools | Solo `/api/*` (V-01) |

---

## 2. Pruebas unitarias mínimas

| Archivo | Casos |
|---|---|
| `client.test.js` | 200 devuelve data; lista devuelve paginación; 400 lanza `ApiError`; 500 lanza; timeout; JSON inválido |
| `fechas.test.js` | ISO → local; rango inclusivo; fechaFin 23:59; zona horaria |
| `query.test.js` | filtros → query string; query → filtros; limpiar; booleanos |
| `validacion.test.js` | título 4/5/200/201; descripción 9/10; puntuación 0/1/5/6/4.5 |
| `formato.test.js` | similitud 0.91 → 91 %; plurales; números |

Cobertura objetivo: **≥ 70 %** en `api/` y `utils/`; no se persigue cobertura en componentes de presentación pura.

---

## 3. Pruebas E2E

### `login.spec.js`

1. Credenciales válidas → dashboard.
2. Credenciales inválidas → error genérico, sin revelar cuál.
3. Ruta privada sin sesión → login con `redirect`.
4. Tras login → vuelve a la ruta solicitada.
5. Logout → login.

### `incidentes.spec.js`

1. Listado carga con paginación.
2. Filtro por categoría refleja la URL y el total.
3. Rango invertido bloquea y muestra mensaje.
4. Alta válida → detalle con toast.
5. Alta con título corto → error inline y foco.
6. Cambio de estado a `RESUELTO` → aparece fecha.
7. Reabrir → fecha desaparece.
8. ID inexistente → estado "no encontrado".

### `asistente.spec.js`

1. Consulta vacía no dispara petición.
2. `RESPONDIDA` muestra pasos y fuentes con %.
3. `SIN_RESULTADOS` no es error y no ofrece calificar.
4. `ERROR` muestra reintento.
5. Calificar 5 → toast y actualización.
6. Calificar 0/6 → bloqueado.
7. Historial muestra los tres estados.

### `conocimiento.spec.js`

1. `soloElegibles` filtra y persiste en URL.
2. Búsqueda sin resultados muestra mensaje.
3. Alta con `verificado=false` muestra "no elegible".
4. Desactivar → aviso RN-12.
5. Reindexar → `SOLICITADA` y resumen.
6. Usuario no admin no ve acciones.

### `dashboard.spec.js`

1. Carga con datos y muestra 4 KPIs.
2. Cambiar rango actualiza la petición.
3. Sin datos → EmptyState.
4. Error 503 → banner.
5. Los valores coinciden con el JSON interceptado.
6. Solo hay peticiones a `/api/analitica/*`.

---

## 4. Mapeo a pruebas del proyecto

| Prueba backend | Verificación frontend |
|---|---|
| TF-01 | Incidente de conectividad → asistente responde con fuentes de conectividad |
| TF-02 | Consulta de error de aplicación → cita el artículo correcto |
| TF-03 | Consulta sin cobertura → `SIN_RESULTADOS`, sin calificar |
| TF-04 | Filtro por categoría coincide con el listado |
| TF-05 | Tendencia semanal coincide con el endpoint (captura) |
| TF-06 | Desactivar artículo → deja de aparecer como fuente |
| TF-07 | Descripción vacía → no se dispara petición |
| TF-08 | Backend/n8n caído → panel `ERROR` controlado |
| TF-09 | Historial de asistencias visible |
| TF-10 | Calificación persiste y se refleja |
| V-01 | Inspección de red: solo `/api/*` |
| V-02 | Sin secretos en bundle (`grep`) |

> El frontend **no sustituye** las pruebas del backend; aporta la evidencia de interfaz.

---

## 5. Accesibilidad

### Automática

- `axe-core` en cada página E2E, sin violaciones `critical` ni `serious`.

### Manual por pantalla

- [ ] Recorrido completo con `Tab`.
- [ ] Foco visible en todos los interactivos.
- [ ] Sin trampas de foco (modal, drawer).
- [ ] Formularios con label y error asociado.
- [ ] Contraste ≥ 4.5:1.
- [ ] Zoom 200 % sin pérdida de contenido.
- [ ] `prefers-reduced-motion` respetado.
- [ ] Gráficos con alternativa textual.

---

## 6. Rendimiento

| Métrica | Objetivo |
|---|---|
| LCP | < 2.5 s |
| CLS | < 0.1 |
| Bundle inicial | < 250 KB gzip |
| Chart.js | Carga diferida |
| Peticiones dashboard | 1 |

Se mide con Lighthouse en build de producción y datos del seed.

---

## 7. Matriz de estados por pantalla

| Pantalla | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Login | spinner | — | credenciales / red | redirect |
| Dashboard | skeletons | sin datos | 503/500 | tarjetas |
| Listado incidentes | filas | sin resultados | 400/500 | tabla |
| Alta incidente | — | — | inline | toast + redirect |
| Detalle | skeleton | 404 recurso | 500 | datos |
| Asistente | spinner | `SIN_RESULTADOS` | 502/504 | `RESPONDIDA` |
| Historial | skeleton | sin asistencias | 500 | timeline |
| Conocimiento | filas | vacío | 500 | tabla |
| Artículo form | — | — | inline | toast |
| Dashboard analítica | skeletons | sin datos | 503 | gráficos |
| Admin | filas | sin registros | 500 | tabla |
| 404/403 | — | — | — | mensaje |

---

## 8. Evidencias requeridas

1. Captura de cada pantalla en estado éxito.
2. Captura de `SIN_RESULTADOS` y de `ERROR` del asistente.
3. Captura de validación inline.
4. Captura de 404 y 403.
5. Captura de la pestaña Red con solo `/api/*` (V-01).
6. Reporte de `npm test` y `npx playwright test`.
7. Reporte de axe sin violaciones críticas.
8. Lighthouse del dashboard.

Las capturas se guardan en el repositorio de evidencias del proyecto, no en el bundle.

---

## 9. CI

```yaml
# .github/workflows/frontend.yml (propuesto)
- npm ci
- npm run lint
- npm run test
- npm run build
- npx playwright test
- npx axe (sobre preview)
```

Reglas:

- Un PR no se fusiona con pruebas rojas.
- El bundle no se publica si falla el build.
- `npm audit` sin vulnerabilidades altas.

---

## 10. Pruebas manuales de regresión

Antes de cada entrega:

1. Login/logout.
2. Crear incidente y verlo en el listado.
3. Cambiar estado y ver fecha.
4. Consultar asistente con y sin resultados.
5. Calificar y ver el KPI.
6. Crear artículo, verificarlo y consultarlo.
7. Desactivar artículo y comprobar que no aparece como fuente.
8. Reindexar y ver el resultado.
9. Dashboard con y sin filtros.
10. 404, 403 y sin conexión.
