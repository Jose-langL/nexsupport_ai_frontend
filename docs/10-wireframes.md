# 10 · Wireframes

> Bocetos de baja fidelidad. No definen píxeles; definen jerarquía, bloques y acciones.
> Todos los datos son de ejemplo tomados del seed del backend.

---

## 1. Login (F-01)

```text
┌───────────────────────────────────────────────────────────────┐
│                                                               │
│  ┌─────────────────────────┐   ┌───────────────────────────┐  │
│  │  NEXT SUPPORT           │   │  Iniciar sesión           │  │
│  │                         │   │                           │  │
│  │  Incidentes, conocimiento│  │  Correo                   │  │
│  │  y asistencia con IA     │  │  [ana.morales@…        ]  │  │
│  │  fundamentada.           │   │                           │  │
│  │                         │   │  Contraseña               │  │
│  │  · Historial trazable    │   │  [••••••••••••    👁]     │  │
│  │  · Fuentes verificadas   │   │                           │  │
│  │  · Indicadores reales    │   │  [ Entrar               ] │  │
│  │                         │   │                           │  │
│  │                         │   │  ¿Olvidaste tu contraseña?│  │
│  └─────────────────────────┘   └───────────────────────────┘  │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

---

## 2. Dashboard (F-03)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Topbar: Dashboard · Inicio / Dashboard      Ana Morales ▾   │
│          ├──────────────────────────────────────────────────────────────┤
│ Dashboard│ Dashboard                                    [Actualizar]    │
│ Incidentes│ [01 oct 2026] – [28 nov 2026]  Categoría ▾  Prioridad ▾    │
│ Conocim. │                                                              │
│ Asistente│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│ Analítica│ │ Total    │ │ Resolución│ │ Promedio │ │ RAG      │        │
│ Admin    │ │   40     │ │   60 %    │ │ 23.4 h   │ │ 3 resp.  │        │
│          │ └──────────┘ └──────────┘ └──────────┘ └──────────┘        │
│          │                                                              │
│          │ ┌──────────────────────────┐ ┌──────────────────────────┐   │
│          │ │ Tendencia semanal        │ │ Por categoría            │   │
│          │ │      ╭─╮                 │ │ Conectividad  ███████ 25%│   │
│          │ │  ╭───╯ ╰──╮              │ │ Software      █████   20%│   │
│          │ │ ─╯         ╰──           │ │ Hardware      ████    18%│   │
│          │ └──────────────────────────┘ └──────────────────────────┘   │
│          │                                                              │
│          │ ┌──────────────────────────┐ ┌──────────────────────────┐   │
│          │ │ Distribución por estado  │ │ Calificaciones           │   │
│          │ │      (dona)              │ │ ★★★★☆  promedio 4.5      │   │
│          │ │  Resuelto 40% · Abierto  │ │ 1 2 3 4 5 (histograma)   │   │
│          │ └──────────────────────────┘ └──────────────────────────┘   │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 3. Incidentes · listado (F-04)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Incidentes                                  [+ Nuevo]        │
│          ├──────────────────────────────────────────────────────────────┤
│          │ [01 oct] – [28 nov]  Categoría ▾  Prioridad ▾  Estado ▾     │
│          │ [Aplicar] [Limpiar]                                          │
│          │                                                              │
│          │ ┌────┬────────────────────────┬────────────┬──────┬────────┐ │
│          │ │ ID │ Título                 │ Categoría  │ Prio │ Estado │ │
│          │ ├────┼────────────────────────┼────────────┼──────┼────────┤ │
│          │ │ 40 │ DNS interno no resuel. │ Conectivid.│CRÍTICA│ABIERTO │ │
│          │ │ 39 │ Excel se cierra…       │ Software   │MEDIA │RESUELTO│ │
│          │ │ 38 │ Impresora sin tóner    │ Hardware   │BAJA  │CERRADO │ │
│          │ └────┴────────────────────────┴────────────┴──────┴────────┘ │
│          │                                         « 1 2 3 » 40 result. │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 4. Alta de incidente (F-05)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Inicio / Incidentes / Nuevo                                  │
│          │ Nuevo incidente                                              │
│          ├──────────────────────────────────────────────────────────────┤
│          │ Título *                                                     │
│          │ [Sin acceso a la red corporativa                        ]    │
│          │                                                              │
│          │ Descripción *                                    0 / 5000    │
│          │ [El usuario no puede acceder a los recursos internos…   ]    │
│          │ [                                                        ]   │
│          │                                                              │
│          │ Categoría *              Prioridad *                         │
│          │ [Conectividad        ▾]  (•) BAJA ( ) MEDIA (•) ALTA ( ) CRIT│
│          │                                                              │
│          │ Responsable *                                                │
│          │ [Luis Pérez          ▾]                                      │
│          │                                                              │
│          │ El incidente se creará con estado ABIERTO.                   │
│          │                                     [Cancelar] [Crear]      │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 5. Detalle de incidente (F-06) · pestaña Asistente (F-07)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Inicio / Incidentes / #3                                     │
│          │ #3 · Error al abrir el ERP       [ALTA] [EN PROGRESO]        │
│          │ Categoría: Aplicaciones · Responsable: Luis Pérez            │
│          │ Creado: 20 nov 2026, 09:00 · Resuelto: —                     │
│          ├──────────────────────────────────────────────────────────────┤
│          │ [ Asistente IA ] [ Historial ] [ Similares ]                 │
│          │                                                              │
│          │ Consultar al asistente                                       │
│          │ [La VPN conecta pero no resuelve nombres internos.       ]   │
│          │ 52 / 2000                                     [Consultar]    │
│          │                                                              │
│          │ ┌──────────────────────────────────────────────────────────┐ │
│          │ │ Solución sugerida                                        │ │
│          │ │ Verifica el servicio DNS del controlador de dominio…     │ │
│          │ │                                                          │ │
│          │ │ Pasos recomendados                                       │ │
│          │ │ 1. Verificar el estado del servicio DNS.                 │ │
│          │ │ 2. Limpiar la caché del controlador.                     │ │
│          │ │ 3. Reiniciar el servicio y probar desde el cliente.      │ │
│          │ │                                                          │ │
│          │ │ Fuentes (2)                                              │ │
│          │ │ ┌────────────────────────────────────────────────────┐   │ │
│          │ │ │ Falla intermitente de DNS corporativo              │   │ │
│          │ │ │ Similitud 91 %                    [Ver artículo]   │   │ │
│          │ │ └────────────────────────────────────────────────────┘   │ │
│          │ │ ┌────────────────────────────────────────────────────┐   │ │
│          │ │ │ VPN no establece conexión                          │   │ │
│          │ │ │ Similitud 84 %                    [Ver artículo]   │   │ │
│          │ │ └────────────────────────────────────────────────────┘   │ │
│          │ │                                                          │ │
│          │ │ ¿Fue útil?  ★ ★ ★ ★ ☆            [Calificar]            │ │
│          │ └──────────────────────────────────────────────────────────┘ │
└──────────┴──────────────────────────────────────────────────────────────┘
```

### Estados del asistente

```text
SIN_RESULTADOS (informativo)
┌──────────────────────────────────────────────────┐
│ No encontramos artículos suficientemente          │
│ relevantes para esta consulta.                    │
│ Prueba con más detalle del error o del sistema.   │
└──────────────────────────────────────────────────┘

ERROR (recuperable)
┌──────────────────────────────────────────────────┐
│ ⚠ El asistente no está disponible.                │
│ La consulta quedó registrada como error.          │
│ [Reintentar]                                      │
└──────────────────────────────────────────────────┘
```

---

## 6. Historial (F-08)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ #3 · Error al abrir el ERP                                   │
│          │ [ Asistente IA ] [ Historial ] [ Similares ]                 │
│          ├──────────────────────────────────────────────────────────────┤
│          │ ● 20 nov 2026, 09:00   [RESPONDIDA]                          │
│          │ │ La VPN conecta pero no resuelve nombres internos.          │
│          │ │ Verifica el servicio DNS…                                  │
│          │ │ Fuentes: DNS corporativo 91 % · VPN 84 %                   │
│          │ │ Calificación: ★★★★★ “Resolvió el problema”                 │
│          │ ●                                                           │
│          │ ● 21 nov 2026, 10:00   [SIN_RESULTADOS]                     │
│          │ │ ¿Cómo configuro una impresora no documentada?              │
│          │ │ (sin respuesta)                                            │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 7. Calificación (F-09)

```text
┌──────────────────────────────────┐
│ ¿Qué tan útil fue la respuesta?  │
│                                  │
│        ★  ★  ★  ★  ☆             │
│        1  2  3  4  5             │
│                                  │
│ Comentario (opcional)            │
│ [..............................] │
│ 0 / 500                          │
│                                  │
│        [Cancelar] [Enviar]       │
└──────────────────────────────────┘
```

---

## 8. Conocimiento · listado (F-10)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Base de conocimiento              [+ Nuevo] [Reindexar todo] │
│          ├──────────────────────────────────────────────────────────────┤
│          │ [buscar en título, problema, síntomas…      ]  [x] Elegibles │
│          │                                                              │
│          │ ┌──────────────────────────────────┬────────┬────────┬─────┐ │
│          │ │ Título                           │ Activo │ Verif. │ RAG │ │
│          │ ├──────────────────────────────────┼────────┼────────┼─────┤ │
│          │ │ Sin internet tras reinicio…      │   ✓    │   ✓    │ ✓   │ │
│          │ │ Wi-Fi lento en salas de juntas   │   ✓    │   ✓    │ ✓   │ │
│          │ │ Impresora sin señal o sin tóner  │   ✓    │   —    │ —   │ │
│          │ │ Artículo obsoleto de prueba      │   —    │   ✓    │ —   │ │
│          │ └──────────────────────────────────┴────────┴────────┴─────┘ │
│          │                                              « 1 2 » 14 res. │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 9. Artículo · alta/edición (F-11)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Inicio / Conocimiento / Nuevo                                │
│          │ Nuevo artículo                                               │
│          ├──────────────────────────────────────────────────────────────┤
│          │ Título *                                                     │
│          │ [.........................................................]  │
│          │ Problema *                                                   │
│          │ [.........................................................]  │
│          │ Síntomas *                                                   │
│          │ [.........................................................]  │
│          │ Causa *                                                      │
│          │ [.........................................................]  │
│          │ Solución *                                                   │
│          │ [.........................................................]  │
│          │                                                              │
│          │ [x] Activo     [ ] Verificado                                │
│          │ ⓘ No será fuente del asistente hasta estar activo y verif.   │
│          │                                     [Cancelar] [Guardar]    │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 10. Administración (F-14 a F-16)

```text
┌──────────┬──────────────────────────────────────────────────────────────┐
│ Sidebar  │ Administración                                               │
│          │ [ Categorías ] [ Usuarios ] [ Áreas ]                        │
│          ├──────────────────────────────────────────────────────────────┤
│          │ Usuarios                                      [+ Nuevo]      │
│          │ ┌────────────────┬─────────────────────┬────────┬───────┐   │
│          │ │ Nombre         │ Correo              │ Rol    │ Activo│   │
│          │ ├────────────────┼─────────────────────┼────────┼───────┤   │
│          │ │ Ana Morales    │ ana.morales@…       │ ADMIN  │  ✓    │   │
│          │ │ María Gómez    │ maria.gomez@…       │ USUARIO│  ✓    │   │
│          │ └────────────────┴─────────────────────┴────────┴───────┘   │
└──────────┴──────────────────────────────────────────────────────────────┘
```

---

## 11. 404 y 403

```text
404                                      403
┌──────────────────────────────┐        ┌──────────────────────────────┐
│           404                │        │           403                │
│   Esta página no existe      │        │  No tienes permiso para       │
│   Revisa el enlace o vuelve  │        │  esta sección.               │
│   al inicio.                 │        │  Requiere rol Administrador. │
│                              │        │                              │
│   [Ir al dashboard]          │        │  [Volver al dashboard]       │
│   [Volver atrás]             │        │  [Cambiar de cuenta]         │
└──────────────────────────────┘        └──────────────────────────────┘
```

---

## 12. Responsive

### Listado en móvil (< 768 px)

```text
┌────────────────────────────┐
│ Incidentes      [+ Nuevo]  │
│ [Filtros ▾]                │
│ ┌────────────────────────┐ │
│ │ #40 DNS no resuelve    │ │
│ │ Conectividad · CRÍTICA │ │
│ │ [ABIERTO]  27 nov      │ │
│ └────────────────────────┘ │
│ ┌────────────────────────┐ │
│ │ #39 Excel se cierra    │ │
│ │ Software · MEDIA       │ │
│ │ [RESUELTO] 26 nov      │ │
│ └────────────────────────┘ │
│        « 1 2 3 »           │
└────────────────────────────┘
```

### Navegación móvil

```text
┌────────────────────────────┐
│ ☰  Next Support      AM ▾ │
├────────────────────────────┤
│ Dashboard                  │
│ Incidentes                 │
│ Conocimiento               │
│ Asistente                  │
│ Analítica                  │
│ ─────────────────────────  │
│ Administración             │
│ Perfil                     │
│ Cerrar sesión              │
└────────────────────────────┘
```
