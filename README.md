# Frontend Next Support

Documentación de diseño y planificación del frontend de **Next Support**, la plataforma de gestión de incidentes con base de conocimiento, asistente RAG y analítica.

Este repositorio contiene **la documentación del frontend**. El código se implementará después siguiendo esta especificación. El backend vive en `../nexsupport_ai_backend`.

> **Frontera arquitectónica (no negociable):** el frontend solo puede llamar a `/api/*` del backend. Nunca consume n8n, Qdrant ni Gemini directamente. Ninguna URL ni clave de esos servicios llega al navegador.

---

## 1. Estado del repositorio

| Elemento | Estado |
|---|---|
| Documentación funcional y técnica | ✅ Completa (este repositorio) |
| Código de la aplicación | ✅ Implementación vanilla HTML, CSS y JavaScript |
| Contrato de API consumido | ✅ Definido en `docs/06-contrato-api.md` |
| Autenticación | ⚠️ Diseñada, pero **sin endpoint en el backend** (ver `docs/13-bloqueos-backend.md`) |
| Catálogos (categorías, usuarios, áreas) | ⚠️ Diseñados, pero **sin endpoint en el backend** |
| Pruebas funcionales (Postman) | ✅ 10 pruebas en `postman/` (ejecución requiere backend) |
| Documento de pruebas y cierre | ✅ En `docs/16-documento-pruebas-y-cierre.md` |

---

## 2. Stack propuesto

| Pieza | Tecnología | Uso |
|---|---|---|
| Build | Vite 5 | Desarrollo, build y proxy `/api` |
| Lenguaje | JavaScript ESM | Sin TypeScript en el MVP |
| UI | HTML semántico + CSS con tokens | Sin framework obligatorio |
| Router | History API (router propio) | Rutas limpias y guards |
| Gráficos | HTML nativo | Indicadores con alternativa textual accesible |
| Pruebas | Vitest + Playwright | Unitarias y E2E |
| Accesibilidad | WCAG 2.2 AA | Teclado, foco, contraste, ARIA |

> **Decisión pendiente:** el equipo puede sustituir vanilla JS por React o Vue. La estructura por features, el contrato de API y las pantallas no cambian; solo cambia la capa de render. Ver `docs/02-arquitectura.md` (ADR-FE-01).

---

## 3. Cómo leer la documentación

| Documento | Contenido |
|---|---|
| [docs/00-vision-alcance.md](docs/00-vision-alcance.md) | Problema, usuarios, alcance y criterios de éxito. |
| [docs/01-requisitos.md](docs/01-requisitos.md) | RF01–RF08 traducidos a capacidades del frontend, RNF y trazabilidad. |
| [docs/02-arquitectura.md](docs/02-arquitectura.md) | Capas, flujo de datos, AppShell, router, estado y ADRs. |
| [docs/03-estructura.md](docs/03-estructura.md) | Árbol de carpetas y responsabilidad de cada archivo. |
| [docs/04-pantallas.md](docs/04-pantallas.md) | Inventario y especificación pantalla por pantalla. |
| [docs/05-navegacion-roles.md](docs/05-navegacion-roles.md) | Sitemap, guards, permisos por rol y redirecciones. |
| [docs/06-contrato-api.md](docs/06-contrato-api.md) | Endpoints consumidos, parámetros, DTOs y errores. |
| [docs/07-errores-y-estados.md](docs/07-errores-y-estados.md) | Manejo de errores, estados de carga/vacío/error y reintentos. |
| [docs/08-componentes.md](docs/08-componentes.md) | Catálogo de componentes compartidos y de dominio. |
| [docs/09-diseno-visual.md](docs/09-diseno-visual.md) | Tokens, tipografía, color, layout y accesibilidad. |
| [docs/10-wireframes.md](docs/10-wireframes.md) | Bocetos ASCII de las pantallas principales. |
| [docs/11-plan-de-trabajo.md](docs/11-plan-de-trabajo.md) | Fases, tareas, dependencias y criterios de aceptación. |
| [docs/12-pruebas-y-calidad.md](docs/12-pruebas-y-calidad.md) | Plan de pruebas y mapeo a las pruebas funcionales del proyecto. |
| [docs/13-bloqueos-backend.md](docs/13-bloqueos-backend.md) | Brechas del backend que afectan al frontend y contratos propuestos. |
| [docs/14-convenciones.md](docs/14-convenciones.md) | Nombres, commits, ramas, revisión y uso de IA. |
| [docs/15-tablero-tareas.md](docs/15-tablero-tareas.md) | Tablero de tareas NSA-21 a NSA-27 y convención de ramas. |
| [docs/16-documento-pruebas-y-cierre.md](docs/16-documento-pruebas-y-cierre.md) | Estrategia, resultados de pruebas y cierre. |

---

## 4. Resumen de pantallas

| ID | Pantalla | Ruta | Rol | Prioridad |
|---|---|---|---|---|
| F-01 | Login | `/login` | Público | Alta |
| F-02 | Recuperar contraseña | `/recuperar-password` | Público | Baja |
| F-03 | Dashboard | `/dashboard` | Ambos | Alta |
| F-04 | Incidentes · listado | `/incidentes` | Ambos | Alta |
| F-05 | Incidente · alta | `/incidentes/nuevo` | Ambos | Alta |
| F-06 | Incidente · detalle | `/incidentes/:id` | Ambos | Alta |
| F-07 | Asistente RAG | pestaña de F-06 | Ambos | Alta |
| F-08 | Historial de asistencias | pestaña de F-06 | Ambos | Alta |
| F-09 | Calificación | modal/panel | Ambos | Alta |
| F-10 | Conocimiento · listado | `/conocimiento` | Ambos (edición admin) | Alta |
| F-11 | Artículo · alta/edición | `/conocimiento/nuevo`, `/conocimiento/:id/editar` | Administrador | Media |
| F-12 | Artículo · detalle | `/conocimiento/:id` | Ambos | Media |
| F-13 | Analítica · reportes | `/analitica` | Ambos | Media |
| F-14 | Admin · categorías | `/administracion/categorias` | Administrador | Baja |
| F-15 | Admin · usuarios | `/administracion/usuarios` | Administrador | Baja |
| F-16 | Admin · áreas | `/administracion/areas` | Administrador | Baja |
| F-17 | Perfil | `/perfil` | Ambos | Media |
| F-18 | 404 | `/404` y catch-all | Ambos | Media |
| F-19 | 403 | `/403` | Ambos | Media |
| F-20 | Error global / sin conexión | estado global | Ambos | Media |

Detalle completo en [docs/04-pantallas.md](docs/04-pantallas.md).

---

## 5. Arranque

```bash
npm install
npm run dev        # http://localhost:5173 con proxy /api -> http://localhost:3000
npm run build
npm run preview
```

Variables de entorno:

```env
VITE_API_URL=http://localhost:3000/api
```

> `VITE_API_URL` es la única variable pública. No se declaran claves de n8n, Qdrant ni Gemini.

La interfaz usa HTML semántico, CSS y JavaScript ESM nativo. Vite solo sirve los archivos durante desarrollo, construye `dist/` y reenvía `/api/*` al backend. En producción el servidor estático debe publicar `dist/` y enviar `/api/*` al backend.

La autenticación y los catálogos todavía no existen en el backend. La pantalla de acceso permite iniciar sesión contra el contrato propuesto y ofrece una sesión demo claramente identificada para recorrer la interfaz. La sesión demo no otorga seguridad ni persiste en el servidor; los formularios usan IDs temporales de categoría y usuario. Administración se muestra sin simular escrituras.

---

## 6. Roles del sistema

| Rol | Descripción | Puede |
|---|---|---|
| `USUARIO` | Personal que reporta y consulta incidentes | Ver dashboard, crear/ver incidentes, consultar asistente, calificar, leer conocimiento |
| `ADMINISTRADOR` | Soporte técnico con gobierno del conocimiento | Todo lo anterior + crear/editar artículos, activar/verificar, reindexar y administrar catálogos |

> Los permisos son **visuales** hasta que el backend implemente autorización real. Ver `docs/13-bloqueos-backend.md`.

---

## 7. Relación con el backend

- Contrato vigente: `../nexsupport_ai_backend/docs/api-contract.md`.
- Reglas de negocio: `../nexsupport_ai_backend/docs/reglas-negocio.md`.
- Requisitos y trazabilidad: `../nexsupport_ai_backend/docs/01-requisitos.md`.
- Brechas que bloquean pantallas: `../nexsupport_ai_backend/docs/02-brechas.md`.

Los documentos de este repositorio **no inventan endpoints**. Cuando una pantalla depende de un endpoint inexistente, se marca como bloqueo y se propone su contrato en `docs/13-bloqueos-backend.md`.
