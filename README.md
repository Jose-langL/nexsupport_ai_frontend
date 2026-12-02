# Next Support · Frontend

Interfaz web de **Next Support**, una aplicación de gestión de incidentes de soporte técnico con un asistente que sugiere soluciones a partir de una base de conocimiento.

Está hecha con **JavaScript (ESM) y Vite**, sin frameworks: el HTML se construye con funciones propias para que sea fácil de entender.

---

## Requisitos

- **Node.js 18 o superior** (incluye `npm`).
- Un backend de Next Support corriendo (por defecto en `http://localhost:3000`).

## Instalación y arranque

```bash
npm install
cp .env.example .env
npm run dev
```

Abre la URL que muestra Vite (normalmente `http://localhost:5173`).

### Scripts disponibles

| Comando            | Qué hace                                             |
|--------------------|------------------------------------------------------|
| `npm run dev`      | Servidor de desarrollo con recarga automática.      |
| `npm run build`    | Genera la versión de producción en `dist/`.          |
| `npm run preview`  | Sirve localmente la versión generada por `build`.    |

### Variables de entorno

Se definen en `.env` (ver `.env.example`):

| Variable        | Ejemplo                       | Uso                                                          |
|-----------------|-------------------------------|--------------------------------------------------------------|
| `VITE_API_URL`  | `http://localhost:3000/api`   | Dónde está el backend. En desarrollo, Vite lo reenvía sin problemas de CORS. |

En producción, si la app y la API se sirven desde el mismo dominio, usa `VITE_API_URL=/api`.

---

## Estructura del proyecto

```
nexsupport_ai_frontend/
├── index.html              # Página base: solo carga src/main.js
├── vite.config.js          # Configuración de Vite (proxy hacia el backend)
├── src/
│   ├── main.js             # Punto de entrada: inicia la app
│   ├── router.js           # Decide qué pantalla mostrar según la URL
│   ├── styles.css          # Estilos globales (tema claro y oscuro)
│   │
│   ├── core/               # Piezas básicas, sin dependencias visuales
│   │   ├── dom.js         # Función h() para crear HTML y helpers de formato
│   │   ├── state.js       # Estado compartido en memoria
│   │   ├── session.js     # Guardar, leer y cerrar la sesión
│   │   ├── navigation.js  # navigate() y refreshRoute()
│   │   ├── theme.js       # Tema claro/oscuro
│   │   └── catalogs.js    # Listas de estados, prioridades y catálogos temporales
│   │
│   ├── api/                # Comunicación con el backend (un archivo por recurso)
│   │   ├── client.js      # apiRequest(): único punto de salida a la red
│   │   ├── errors.js      # Traduce códigos de error a mensajes
│   │   ├── auth.js
│   │   ├── incidentes.js
│   │   ├── articulos.js
│   │   ├── asistente.js
│   │   └── analitica.js
│   │
│   ├── ui/                 # Componentes reutilizables
│   │   ├── base.js        # Botones, badges, tarjetas, estados (vacío, carga, error)
│   │   ├── forms.js       # Campos, validación y estado de envío
│   │   ├── data.js        # Tablas, paginación, barras y filtros
│   │   ├── collection.js  # Plantilla para pantallas de listado
│   │   ├── shell.js       # Estructura fija: barra superior, menú lateral
│   │   ├── rating-dialog.js
│   │   ├── toast.js       # Notificaciones
│   │   └── connection.js  # Aviso de "sin conexión"
│   │
│   ├── features/           # Una carpeta por área funcional (pantallas)
│   │   ├── auth/          # Inicio de sesión
│   │   ├── dashboard/     # Dashboard general
│   │   ├── incidents/     # Listado, alta, detalle, asistente e historial
│   │   ├── knowledge/     # Base de conocimiento: listado, alta/edición y detalle
│   │   ├── analytics/     # Analítica
│   │   ├── admin/         # Administración de catálogos
│   │   ├── profile/       # Perfil
│   │   └── errors.js      # Pantallas 403 y 404
│   │
│   └── handlers/           # Eventos globales
│       ├── index.js       # Registra todos los listeners
│       ├── submit.js      # Envío de formularios
│       ├── actions.js     # Clics en botones con data-action
│       └── keyboard.js    # Teclado (menú móvil, estrellas)
│
└── docs/
    └── 06-contrato-api.md  # Endpoints que consume el frontend
```

### Cómo fluye una acción

1. El usuario hace clic o envía un formulario.
2. El **handler** (`handlers/`) lee los datos y llama a una función de **API** (`api/`).
3. La **API** usa `apiRequest()` y devuelve los datos o lanza un `ApiError`.
4. La **feature** (`features/`) dibuja el resultado con los componentes de `ui/`.

Las pantallas nunca llaman a `fetch` directamente, y los componentes no conocen las pantallas.

---

## Convenciones

- **Sin `innerHTML`.** Todo el HTML se crea con `h(tag, atributos, hijos)` de `core/dom.js`. Así no se inyecta código por accidente.
- **Un archivo por pantalla o recurso.** Si una pantalla crece, divídela en más archivos dentro de su carpeta en `features/`.
- **Idioma:** la interfaz y los comentarios van en español.
- **Estados de pantalla:** cada pantalla debe manejar carga, vacío, error y datos (usa `loadingState`, `emptyState` y `errorState`).

### Cómo agregar una pantalla nueva

1. Crea `src/features/<area>/<pantalla>.js` con una función `renderMiPantalla(main)`.
2. Si necesitas datos del backend, agrega el método en `src/api/<recurso>.js`.
3. Agrega la ruta en `matchRoute()` y el caso en `renderPage()` dentro de `src/router.js`.
4. Agrega el enlace en `NAV_ITEMS` de `src/ui/shell.js` si debe aparecer en el menú.

---

## Estado actual

Algunas partes dependen de funciones que el backend todavía no tiene. La interfaz las marca de forma visible:

- **Autenticación:** no hay login real. Se usa un **modo demo** con datos de prueba. No protege información.
- **Categorías y usuarios:** son catálogos temporales en `core/catalogs.js`.
- **Administración** (categorías, usuarios, áreas): la pantalla existe, pero está deshabilitada hasta que haya endpoints.
- **Perfil:** los datos vienen de la sesión, no de `GET /api/auth/me`.

El detalle de cada endpoint que usa la app está en [`docs/06-contrato-api.md`](docs/06-contrato-api.md).

El tablero de tareas y el cierre de pruebas están en [`docs/15-tablero-tareas.md`](docs/15-tablero-tareas.md) y [`docs/16-documento-pruebas-y-cierre.md`](docs/16-documento-pruebas-y-cierre.md). La colección Postman está en `postman/`.

---

## Roles

| Rol            | Puede                                                                                  |
|----------------|----------------------------------------------------------------------------------------|
| Usuario        | Ver y crear incidentes, usar el asistente, consultar la base de conocimiento y analítica. |
| Administrador  | Todo lo anterior, más crear y editar artículos, reindexar y administrar catálogos.      |

Las rutas de administrador están protegidas en el frontend (en `router.js`, con la marca `admin` de cada ruta). El backend también debe validar los permisos.
