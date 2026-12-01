# 00 · Visión y alcance

> **Estado:** documentación base aprobada para implementación.
> **Alcance:** interfaz web del sistema Next Support.
> **Fuente de requisitos:** `../nexsupport_ai_backend/docs/01-requisitos.md` y `api-contract.md`.

---

## 1. Problema

Los incidentes tecnológicos se registran sin aprovechar el historial. El técnico repite diagnósticos, no encuentra soluciones ya verificadas y la organización no tiene indicadores confiables para decidir.

## 2. Objetivo del frontend

Ofrecer una interfaz que:

1. Permita **registrar y seguir incidentes** sin fricción.
2. Exponga la **base de conocimiento** con su estado de elegibilidad.
3. Permita **consultar al asistente RAG** y ver las fuentes exactas que fundamentan la respuesta.
4. Guarde y muestre el **historial y la calificación** de cada asistencia.
5. Presente **indicadores y gráficos** calculados por SQL, sin cifras inventadas.

---

## 3. Usuarios

| Persona | Rol técnico | Necesita |
|---|---|---|
| Personal de cualquier área | `USUARIO` | Reportar un incidente, consultar el asistente, calificar la utilidad |
| Técnico de soporte | `ADMINISTRADOR` | Gestionar conocimiento, verificar artículos, reindexar, administrar catálogos |
| Coordinador de soporte | `ADMINISTRADOR` | Dashboard, tendencias, efectividad del asistente |

> El backend define dos roles (`ADMINISTRADOR`, `USUARIO`) y un `area_id` por usuario. El frontend no crea roles nuevos.

---

## 4. Alcance

### Sí entra

- Login y sesión (pantalla y flujo; contrato pendiente en backend).
- Dashboard con los 7 KPI del contrato.
- CRUD de incidentes según endpoints existentes (sin borrado).
- Cambio de estado de incidentes.
- Consulta al asistente con estados `RESPONDIDA`, `SIN_RESULTADOS`, `ERROR`.
- Historial de asistencias y calificación 1–5.
- Listado, detalle, alta y edición de artículos; activar/verificar; reindexar.
- Administración de catálogos (depende de endpoints nuevos).
- Perfil, 403, 404, error global y sin conexión.
- Accesibilidad WCAG 2.2 AA y diseño responsive.

### No entra

- Consumo directo de n8n, Qdrant o Gemini.
- Edición de la respuesta generada por la IA.
- Borrado físico de artículos o incidentes (se usa estado).
- Gestión de flujos de n8n.
- Métricas en tiempo real o websockets.
- Internacionalización (interfaz en español).
- Facturación o multiempresa.

---

## 5. Criterios de éxito

| ID | Criterio | Evidencia |
|---|---|---|
| EX-01 | Un usuario puede registrar un incidente en menos de 2 minutos | Prueba E2E + medición |
| EX-02 | El asistente muestra fuentes y similitud, y distingue "sin resultados" de "error" | Captura + prueba E2E |
| EX-03 | Toda cifra del dashboard proviene de `/api/analitica/*` | Inspección de red (V-01) |
| EX-04 | Ninguna petición del navegador sale de `/api/*` | Inspección de red |
| EX-05 | La app es operable solo con teclado | Auditoría a11y |
| EX-06 | El estado de cada pantalla (carga, vacío, error) está cubierto | Revisión de QA |
| EX-07 | No hay secretos ni URLs internas en el bundle | `grep` sobre `dist/` |

---

## 6. Supuestos

1. El backend expone `/api` en el mismo origen o mediante proxy.
2. Los IDs son enteros positivos.
3. Las fechas viajan en ISO-8601 y se muestran en zona local.
4. El backend aplica las reglas de negocio; el frontend solo valida para dar feedback temprano.
5. Los catálogos y la autenticación se implementarán en el backend antes del cierre (ver bloqueos).

---

## 7. Decisiones abiertas

| ID | Decisión | Impacto | Dueño |
|---|---|---|---|
| DA-01 | Framework de UI: vanilla vs React | Estructura de render | Equipo |
| DA-02 | Mecanismo de sesión: JWT en memoria vs cookie | Login y guards | Backend + equipo |
| DA-03 | Existencia de `/api/categorias`, `/api/usuarios`, `/api/areas` | Formularios y admin | Backend |
| DA-04 | Endpoint de casos similares | Pestaña opcional F-06 | Equipo |
| DA-05 | Mostrar estado de indexación (`indexado_en`) | Detalle de artículo | Backend |
| DA-06 | Edición de calificación ya enviada | Flujo F-09 | Backend (upsert ya previsto) |

---

## 8. Glosario

| Término | Significado |
|---|---|
| **Incidente** | Reporte de un problema tecnológico con prioridad y estado. |
| **Artículo** | Solución técnica documentada; solo si está activo y verificado es fuente RAG. |
| **Elegible RAG** | `activo = true AND verificado = true`. |
| **Consulta IA** | Intento de asistencia con estado auditable. |
| **Fuente** | Artículo citado por una respuesta, con similitud 0–1. |
| **AppShell** | Marco persistente con sidebar, topbar y contenedor de página. |
| **KPI** | Indicador calculado por SQL en el backend. |
| **TF-xx** | Prueba funcional obligatoria del proyecto. |
