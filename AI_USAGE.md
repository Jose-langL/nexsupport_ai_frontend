# Uso de IA en la implementación

## 1. Alcance asistido

- Se generó y revisó la estructura inicial de la interfaz, los componentes DOM,
  los estilos y el flujo de navegación.
- La implementación se contrastó con la documentación funcional y con el contrato
  `../nexsupport_ai_backend/docs/api-contract.md`.
- Se prepararon la limpieza del repositorio (`.gitignore`, artefactos de Vite), la
  colección Postman y la documentación de pruebas y cierre.

## 2. Límites respetados

- La autenticación y los catálogos siguen marcados como bloqueos del backend: los
  flujos demo están identificados y las pantallas de administración no simulan
  escrituras sobre endpoints inexistentes.
- El renderizado de datos usa nodos DOM y `textContent`; las peticiones HTTP se
  centralizan en `src/api/client.js` y solo usan `/api/*`.
- No se incluyeron claves, credenciales ni datos reales de usuarios en el código.
- Ninguna URL ni clave de n8n, Qdrant o Gemini llega al navegador.

## 3. Revisión humana

- Cada tarea se entrega en una rama con el nombre de la tarea de Jira y se somete
  a revisión antes de fusionarse en `main`.
- Los criterios de aceptación y la definición de terminado viven en
  `docs/15-tablero-tareas.md` y `docs/16-documento-pruebas-y-cierre.md`.
- La ejecución de las pruebas que dependen del backend requiere su entorno real;
  el resultado no se inventa y se registra como pendiente cuando no está disponible.
