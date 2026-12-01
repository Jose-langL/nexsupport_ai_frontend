# Notas sobre el uso de IA

Usé herramientas de IA como apoyo para armar pantallas, ordenar algunos módulos y preparar documentación. El código y los textos del repositorio se revisaron antes de integrarlos.

## Decisiones que se mantienen

- El frontend solo se comunica con el backend por rutas `/api/*`.
- Las llamadas HTTP están en `src/api/`. Las pantallas no llaman a `fetch` directamente.
- Los datos de usuario se muestran como texto en el DOM; no se usa `innerHTML` para pintarlos.
- La sesión demo y los catálogos temporales están señalados en la interfaz. No reemplazan funciones que el backend todavía no ofrece.
- No se guardan claves ni credenciales en el código.

## Pendientes del backend

El login real y los endpoints para administrar categorías, usuarios y áreas no están disponibles. Por eso el login demo solo sirve para navegar la aplicación y las pantallas de administración no guardan cambios.

La colección de Postman contiene pruebas definidas para la API. Para saber si pasan, hay que ejecutarlas con el backend levantado y con sus datos de prueba.
