# Next Support · Frontend

Frontend del sistema Next Support. Desde aquí se registran incidentes, se consulta la base de conocimiento y se usa el asistente para buscar soluciones. También incluye un dashboard y una sección de analítica.

La app está hecha con JavaScript, HTML y CSS usando Vite. No usa un framework de interfaz.

## Requisitos

- Node.js 18 o superior.
- El backend de Next Support, si se quieren probar las llamadas a la API.

## Instalar y ejecutar

```bash
npm install
cp .env.example .env
npm run dev
```

Vite muestra en la terminal la dirección local. Por defecto es `http://localhost:5173`.

En `.env` se configura `VITE_API_URL`. En desarrollo, Vite usa ese valor para reenviar las peticiones de `/api` al backend. El valor inicial es `http://localhost:3000/api`.

## Comandos

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Inicia Vite en modo desarrollo. |
| `npm run build` | Genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente esa versión. |

## Carpetas principales

```text
src/
├── api/        llamadas al backend y manejo de respuestas
├── core/       sesión, navegación, estado y helpers del DOM
├── features/   pantallas de incidentes, conocimiento, analítica y perfil
├── handlers/  eventos de formularios, botones y teclado
├── ui/         elementos compartidos, formularios y tablas
├── router.js  rutas y permisos de las pantallas
└── main.js    inicio de la aplicación
```

Las pantallas llaman a los módulos de `api/`; estos usan `api/client.js` para las peticiones. Las peticiones del frontend pasan por `/api`.

## Lo que todavía depende del backend

- El login real no está disponible. La pantalla permite entrar en modo demo, que solo sirve para recorrer la interfaz y no protege datos.
- Las categorías y usuarios de algunos formularios son datos temporales.
- Las pantallas de administración existen, pero no guardan cambios porque faltan endpoints para esos catálogos.
- Los datos de perfil salen de la sesión local.

## Documentos y pruebas

- [Contrato de API](docs/06-contrato-api.md): endpoints que usa el frontend.
- [Tablero de tareas](docs/15-tablero-tareas.md): organización del trabajo y ramas actuales.
- [Pruebas y estado de entrega](docs/16-documento-pruebas-y-cierre.md): qué está definido y qué falta ejecutar.
- [Colección Postman](postman/README.md): instrucciones para probar la API.

## Roles

| Rol | Acceso |
|---|---|
| Usuario | Incidentes, asistente, base de conocimiento y analítica. |
| Administrador | Lo anterior, más edición de artículos y administración de catálogos. |

Las rutas de administración se ocultan o protegen desde el frontend. El backend también debe validar los permisos.
