# Uso de IA en la implementación

- Se generó y revisó la estructura inicial de la interfaz, los componentes DOM, estilos y flujo de navegación.
- La implementación fue contrastada con `docs/00` a `docs/14` y el contrato `../nexsupport_ai_backend/docs/api-contract.md`.
- Se revisaron los límites documentados de autenticación y catálogos: los flujos demo están identificados y las pantallas de administración no simulan persistencia.
- El renderizado de datos usa nodos DOM y `textContent`; las peticiones HTTP se centralizan en `src/api.js` y solo usan `/api/*`.
- No se incluyeron claves, credenciales ni datos reales de usuarios en el código.
información