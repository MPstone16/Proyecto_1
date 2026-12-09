# Diseño de interfaz — Recordatorios de voz

> **Fuente:** `Mockups_Recordatorios_de_voz.docx` (pantallas M01 a M09).
> **Alcance:** exclusivamente diseño visual y de interacción. Las reglas de validación y comportamiento están en [`REGLAS_DE_NEGOCIO.md`](./REGLAS_DE_NEGOCIO.md).
> **Destino:** frontend React 19 + TypeScript + Vite del repositorio.

Los colores de este documento se tomaron directamente de los píxeles de los mockups. Las medidas se obtuvieron midiendo las imágenes (exportadas a 2× sobre un lienzo de escritorio de 1280 × 800 px y de teléfono de 390 px) y están expresadas en **px CSS**; se redondearon a la escala de espaciado de §5.

---

## 1. Principios de diseño

El usuario es un **familiar o cuidador** que programa tareas cotidianas y necesita estar seguro de que cada mensaje llegó. El adulto mayor no usa la interfaz.

1. **Cuatro secciones, siempre las mismas:** Inicio, Adultos mayores, Recordatorios, Historial, en computador y en teléfono.
2. **Ver antes de guardar:** el formulario de recordatorio muestra la vista previa *"Así sonará la llamada"*.
3. **El estado se lee, no solo se ve:** cada estado lleva texto, color y un punto; nunca color solo.
4. **Errores que ayudan:** cada error dice qué pasó y cómo corregirlo, junto al campo afectado.
5. **Confirmar lo irreversible:** eliminar siempre abre un diálogo que muestra qué se elimina.
6. **Alto contraste y objetivos grandes:** paleta fría con texto oscuro, mínimo 14 px de texto y campos de 48 px de alto.

---

## 2. Paleta de color

### 2.1 Tokens base

| Token | Hex | Uso |
|---|---|---|
| `--color-ink` | `#1D2B3A` | Texto principal, títulos, panel oscuro de autenticación, tarjeta de vista previa |
| `--color-ink-muted` | `#4A5B6B` | Subtítulos, encabezados de tabla, etiquetas de KPI, notas |
| `--color-bg` | `#EEF3F6` | Fondo general de la aplicación |
| `--color-surface` | `#FFFFFF` | Tarjetas, barra lateral, campos, diálogos, encabezado y barra inferior móvil |
| `--color-border` | `#C9D6DF` | Bordes de tarjetas, separadores de tabla, borde de la barra lateral |
| `--color-border-input` | `#7A8FA0` | Borde de campos y filtros (oscurecido desde `#8DA2B2` del mockup para cumplir 3:1, ver §10; aprobado 2026-11-05) |
| `--color-primary` | `#0F6E8C` | Botón principal, logotipo, barra del ítem activo, borde del botón secundario |
| `--color-primary-strong` | `#0B566E` | Texto de enlaces, texto del ítem activo, texto del estado "Programado" |
| `--color-primary-soft` | `#E1F0F5` | Fondo del ítem activo del menú y del estado "Programado" |
| `--color-danger` | `#9B2226` | Errores de campo, botón y enlace "Eliminar" |
| `--color-on-dark` | `#FFFFFF` | Texto sobre `--color-primary`, `--color-danger` e `--color-ink` |
| `--color-on-dark-muted` | `#BFD3E0` | Texto secundario sobre fondo oscuro |
| `--color-wave` | `#72B5CA` | Barras de la onda de voz decorativa |
| `--color-overlay` | `rgba(29, 43, 58, 0.55)` | Velo detrás del diálogo de confirmación |

### 2.2 Colores de estado (insignias y avisos)

| Estado | Texto / punto | Fondo | Contraste | Pantallas |
|---|---|---|---|---|
| Programado | `#0B566E` | `#E1F0F5` | 7.0:1 | M03, M06, M09 |
| En cola · Sonando · En curso | `#35516B` | `#E4ECF3` | 6.9:1 | M08, M09 |
| Completada | `#1F6B3A` | `#E3F3E8` | 5.7:1 | M03, M08, M09 |
| Ocupado · Sin respuesta | `#8A5A00` | `#FFF1D1` | 5.3:1 | M08, M09 |
| Fallida | `#9B2226` | `#FBE7E7` | 6.7:1 | M08, M09 |
| Cancelada | `#4A5B6B` | `#EEF3F6` | 6.3:1 | Sin mockup; neutro sugerido |
| Aviso de éxito | `#1F6B3A` | `#E3F3E8`, borde `#9CCBA9` | 5.7:1 | M04 |

> "Cancelada" no aparece en ningún mockup. Se propone el neutro para distinguirla de "Fallida" (rojo) sin sugerir error.

### 2.3 Contraste verificado (WCAG 2.1)

| Par | Relación | Requisito |
|---|---|---|
| `#1D2B3A` sobre `#EEF3F6` | **12.9:1** | ≥ 4.5 ✔ |
| `#1D2B3A` sobre `#FFFFFF` | 14.4:1 | ≥ 4.5 ✔ |
| `#4A5B6B` sobre `#EEF3F6` | 6.3:1 | ≥ 4.5 ✔ |
| `#FFFFFF` sobre `#0F6E8C` (botón) | **5.8:1** | ≥ 4.5 ✔ |
| `#0B566E` sobre `#FFFFFF` (enlace) | 8.2:1 | ≥ 4.5 ✔ |
| `#9B2226` sobre `#EEF3F6` (error) | 7.1:1 | ≥ 4.5 ✔ |
| `#FFFFFF` sobre `#9B2226` (peligro) | 7.9:1 | ≥ 4.5 ✔ |
| `#BFD3E0` sobre `#1D2B3A` | 9.3:1 | ≥ 4.5 ✔ |
| `#8DA2B2` sobre `#FFFFFF` (borde de campo del mockup) | 2.6:1 | ≥ 3.0 (componentes) ✘ ver §10 |
| `#7A8FA0` sobre `#FFFFFF` (borde de campo adoptado) | 3.35:1 | ≥ 3.0 (componentes) ✔ |

### 2.4 Modo de color

Los mockups solo definen **tema claro**. La aplicación debe declarar únicamente el esquema claro (hoy `src/index.css` declara `color-scheme: light dark` y redefine colores para modo oscuro; eso debe reemplazarse).

---

## 3. Tipografía

- **Familia:** Inter (Google Fonts o paquete local), alternativa `system-ui, 'Segoe UI', Roboto, sans-serif`.
- **Pesos:** 400 (texto), 500 (encabezados de tabla), 600 (etiquetas, botones, insignias), 700 (títulos y cifras).
- **Tamaño mínimo:** 14 px en cualquier texto.

| Estilo | Tamaño / interlineado | Peso | Color | Ejemplo |
|---|---|---|---|---|
| Display (auth) | 42 / 1.1 | 700 | `--color-on-dark` | "Un mensaje a su hora, con voz." |
| H1 página | 30 / 1.2 | 700 | `--color-ink` | "Buenos días, Carolina", "Historial de llamadas" |
| H2 sección | 20 / 1.3 | 700 | `--color-ink` | "Próximas llamadas", "Agregar adulto mayor" |
| Cifra KPI | 36 / 1.1 | 700 | `--color-ink` | "3" |
| Lead | 17 / 1.5 | 400 | `--color-on-dark-muted` | Texto bajo el display |
| Subtítulo | 16 / 1.5 | 400 | `--color-ink-muted` | "Estas son las próximas llamadas programadas." |
| Cuerpo | 16 / 1.5 | 400 | `--color-ink` | Celdas de tabla, valores de campo |
| Cuerpo fuerte | 16 / 1.5 | 700 | `--color-ink` | Columna "Cuándo", nombres en lista de adultos |
| Etiqueta | 15 / 1.4 | 600 | `--color-ink` | "Correo electrónico" |
| Encabezado de tabla | 15 / 1.4 | 500 | `--color-ink-muted` | "Cuándo", "Mensaje" |
| Botón | 16 / 1 | 600 | según variante | "Guardar recordatorio" |
| Insignia | 15 / 1 | 600 | según estado | "Completada" |
| Pequeño | 14 / 1.4 | 400 | `--color-ink-muted` | "Quedan 169 de 250 caracteres", etiqueta de KPI |
| Error | 15 / 1.4 | 600 | `--color-danger` | "Este correo ya tiene una cuenta…" |
| Vista previa | 20 / 1.5 | 400 | `--color-on-dark` | «Rosa, es hora de tomar…» |
| Pestaña móvil | 14 / 1 | 500 | `--color-ink-muted` / activo `--color-primary-strong` | "Historial" |

---

## 4. Iconografía

- Estilo **de línea**, trazo de ~2 px, extremos redondeados, 24 px en el menú y 20 px dentro de botones y mensajes.
- Iconos usados en los mockups:

| Icono | Uso |
|---|---|
| Teléfono | Logotipo (blanco dentro de un cuadrado `--color-primary`) |
| Casa | Inicio |
| Dos personas | Adultos mayores |
| Campana | Recordatorios |
| Reloj | Historial |
| Más (+) | Botón "Nuevo recordatorio" |
| Visto (✓) | Aviso de éxito |
| Triángulo de advertencia | Mensaje de error bajo un campo |
| Triángulo sólido hacia abajo (▼) | Selectores y filtros |

- Los iconos del menú son decorativos (la etiqueta de texto siempre está visible) y se ocultan a lectores de pantalla.
- Una librería con este estilo (p. ej. Lucide) encaja con los mockups.

---

## 5. Espaciado, radios y elevación

### 5.1 Escala de espaciado (base 4 px)

`4 · 8 · 12 · 16 · 20 · 24 · 28 · 32 · 40 · 48 · 64`

### 5.2 Radios

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 8 px | Campos, botones, filtros, cuadrado del logotipo |
| `--radius-md` | 10 px | Ítem del menú lateral |
| `--radius-lg` | 12 px | Tarjetas, tabla, aviso de éxito, resumen dentro del diálogo |
| `--radius-xl` | 16 px | Diálogo, tarjeta de vista previa |
| `--radius-pill` | 999 px | Insignias de estado |

### 5.3 Bordes y sombras

- Tarjetas y tablas: borde de 1 px `--color-border`, **sin sombra**.
- Campos: borde de 2 px `--color-border-input`; en error, 2 px `--color-danger`.
- Diálogo: sin borde, sombra suave grande (`0 20px 40px rgba(29,43,58,0.25)`), sobre el velo `--color-overlay`.

---

## 6. Componentes

### 6.1 Logotipo

- Cuadrado de 32–36 px, `--radius-sm`, fondo `--color-primary`, icono de teléfono blanco.
- A la derecha, "Recordatorios de voz" en 18–20 px, peso 700. Sobre fondo oscuro el texto es blanco; sobre blanco, `--color-ink`.
- En la barra lateral el nombre puede partirse en dos líneas ("Recordatorios de / voz").

### 6.2 Botones

| Variante | Fondo | Texto | Borde | Ejemplos |
|---|---|---|---|---|
| Principal | `--color-primary` | blanco | — | "Iniciar sesión", "Crear cuenta", "Guardar perfil", "Guardar recordatorio", "+ Nuevo recordatorio" |
| Secundario | `--color-surface` | `--color-primary-strong` | 2 px `--color-primary` | "Cancelar", "Conservar recordatorio" |
| Peligro | `--color-danger` | blanco | — | "Eliminar recordatorio" |

- Alto 48 px, padding horizontal 24–32 px, `--radius-sm`, texto 16 px/600.
- En formularios de autenticación y en móvil ocupan **todo el ancho**; en escritorio, ancho según contenido.
- Icono opcional a la izquierda con 8 px de separación.
- Estados: *hover* oscurece el fondo (principal → `--color-primary-strong`); *focus* con anillo visible de 2 px `--color-primary` y 2 px de separación; *disabled* con opacidad 0.5 y sin puntero; *cargando* mantiene el ancho y muestra un indicador.

### 6.3 Enlaces de texto

- `--color-primary-strong`, peso 600, **subrayados** siempre.
- Variante de peligro: "Eliminar" en `--color-danger`, subrayado (M06).
- Usos: "Crear una cuenta", "Iniciar sesión", "Cerrar sesión", "Editar", "Eliminar".

### 6.4 Campos de formulario

- **Etiqueta visible siempre** encima del campo (Etiqueta, 15 px/600), 8 px de separación.
- Campo: alto **48 px**, fondo blanco, borde 2 px `--color-border-input`, `--radius-sm`, padding horizontal 16–20 px, texto 16 px.
- Separación vertical entre campos: 24 px.
- **Ayuda** bajo el campo (Pequeño, `--color-ink-muted`): "Use al menos 8 caracteres.", "Zona horaria: Ecuador (GMT-5)".
- **Error** bajo el campo: icono de triángulo + texto Error en `--color-danger`, borde del campo en `--color-danger`. El texto de error reemplaza a la ayuda mientras exista.
- **Área de texto** (Mensaje): mínimo 3 líneas (~120 px), sin redimensionar horizontalmente. Debajo, en la misma fila: a la izquierda la zona horaria, a la derecha el contador "Quedan N de 250 caracteres".
- **Selector**: mismo aspecto que el campo, con ▼ a la derecha. En el selector de adulto mayor cada opción muestra "Nombre · +593 99 000 0101" (en móvil, solo el nombre).
- **Fecha y hora**: dos campos lado a lado (≈ 50/50) en escritorio y en móvil. Formato visible: "miércoles, 14 de octubre de 2026" (escritorio) o "14 oct 2026" (móvil); hora "8:00 a. m.".

### 6.5 Filtros

- Botón con borde 2 px `--color-border-input`, `--radius-sm`, alto 44–48 px, fondo blanco.
- Contenido: "Etiqueta: **Valor** ▼" (la etiqueta en 400, el valor en 700). Valor por defecto "Todos".
- Se colocan en fila con 16 px de separación, encima de la tabla y a 24 px de ella.
- En móvil se abrevian: "Adulto: Todos", "Estado: Todos".

### 6.6 Insignia de estado

- Forma de píldora, alto 28 px, padding horizontal 12–16 px, punto circular de 8 px a la izquierda con 8 px de separación.
- Texto 15 px/600; texto y punto del mismo color; fondo según §2.2.
- Textos posibles: Programado, En cola, Sonando, En curso, Completada, Ocupado, Sin respuesta, Fallida, Cancelada.

### 6.7 Aviso de éxito (banner)

- Fondo `#E3F3E8`, borde 1 px `#9CCBA9`, `--radius-lg`, padding 16–20 px, icono ✓ + texto 17 px/600 en `#1F6B3A`.
- Se coloca **encima** del contenido que cambió (M04: encima de la lista de adultos mayores).
- Ejemplo: "Perfil de Luis Alberto Mendoza guardado."

### 6.8 Tarjeta

- Fondo blanco, borde 1 px `--color-border`, `--radius-lg`, padding 20–24 px.
- **Tarjeta KPI** (M03): etiqueta Pequeño arriba, cifra KPI debajo; la tarjeta "Última llamada" muestra una insignia y debajo "Ayer, 8:00 a. m. · Rosa Elena Vera" en Pequeño. Alto ≈ 112 px, tres tarjetas en fila con 24 px de separación.

### 6.9 Tabla

- Contenida en una tarjeta (sin padding lateral extra: las celdas llevan 24 px a la izquierda).
- Título opcional de tarjeta (H2) arriba (M03: "Próximas llamadas").
- Encabezado: estilo Encabezado de tabla, separado del cuerpo por una línea de 2 px `--color-border`.
- Filas: alto mínimo 56 px, separadas por línea de 1 px `--color-border`, contenido centrado verticalmente.
- Primera columna "Cuándo" en Cuerpo fuerte.
- Mensaje: en Inicio y Mis recordatorios se muestra completo y puede ocupar dos líneas; en Historial se **trunca con puntos suspensivos** a una línea.
- Columna "Acciones" (M06): enlaces "Editar" y "Eliminar" apilados.
- Columna "Estado": insignia alineada a la izquierda.

### 6.10 Diálogo de confirmación

- Ancho 520 px (máximo `calc(100% - 32px)` en móvil), `--radius-xl`, padding 28–32 px, centrado sobre el velo `--color-overlay`.
- Contenido:
  1. Título H2 en forma de pregunta: "¿Eliminar este recordatorio?"
  2. Consecuencia en Subtítulo: "Se cancelará la llamada programada y no se podrá recuperar."
  3. **Resumen** del elemento en una caja `--color-bg` con borde `--color-border` y `--radius-lg`: primera línea en negrita "Hoy, 1:00 p. m. · Luis Alberto Mendoza", luego el mensaje.
  4. Acciones alineadas a la derecha: secundario "Conservar recordatorio" + peligro "Eliminar recordatorio", con 16 px de separación. En móvil se apilan a todo el ancho, con la acción segura arriba.
- Los botones nombran la acción concreta (nunca "Sí / No" ni "Aceptar").
- El foco inicial va a "Conservar recordatorio"; `Esc` y clic en el velo cierran sin eliminar.

### 6.11 Tarjeta de vista previa "Así sonará la llamada"

- Fondo `--color-ink`, `--radius-xl`, padding 24–32 px.
- Contenido, de arriba abajo:
  1. Título "Así sonará la llamada" (16 px/600, `--color-on-dark-muted`).
  2. Onda de voz decorativa (§6.12).
  3. El mensaje entre comillas angulares «…» en estilo Vista previa, blanco.
  4. Separador de 1 px (blanco al 15 %).
  5. Metadatos en Pequeño `--color-on-dark-muted`: "Llamada a Rosa Elena Vera", "miércoles 14 de octubre, 8:00 a. m.", "Voz sintetizada en español".
- Se actualiza en tiempo real al escribir. En móvil se muestra sin metadatos, entre el contador y el botón "Guardar recordatorio".
- Mientras el mensaje está vacío, la tarjeta muestra un texto guía en `--color-on-dark-muted` (p. ej. "Escriba un mensaje para ver cómo sonará").

### 6.12 Onda de voz (decorativa)

- Fila de barras verticales de 4 px de ancho y 3–4 px de separación, extremos redondeados, color `--color-wave` con opacidades entre 0.6 y 1, alturas variables entre 16 y 40 px.
- Aparece en el panel de autenticación (M01) y en la vista previa (M05, M09).
- Puramente decorativa: oculta para lectores de pantalla y estática (si se anima, respetar `prefers-reduced-motion`).

### 6.13 Estado vacío

Las HU piden pantallas que expliquen la ausencia de datos; no hay mockup. Propuesta coherente con el sistema:

- Dentro de la tarjeta de la tabla, centrado, padding 48 px.
- Icono de la sección (40 px, `--color-ink-muted`), título H2 y una frase en Subtítulo.
- Botón principal cuando haya una acción: "Nuevo recordatorio" o "Agregar adulto mayor".
- Textos sugeridos:
  - Recordatorios: "Todavía no tiene recordatorios" · "Cree el primero y el sistema llamará a la hora indicada."
  - Historial: "Aún no se ha realizado ninguna llamada" · "Aquí verá si cada mensaje llegó."
  - Adultos mayores: "Aún no ha registrado adultos mayores" · "Agregue uno para poder programar recordatorios."

---

## 7. Diseños de página (layouts)

### 7.1 Autenticación (M01, M02) — escritorio

- Pantalla dividida **50 / 50** a toda la altura.
- **Panel izquierdo** `--color-ink`, padding 64 px:
  - Arriba: logotipo (texto blanco).
  - Centro vertical: Display + Lead (máx. ~560 px de ancho) + onda de voz (solo en M01).
  - Abajo: "Para familiares y cuidadores" en Pequeño `--color-on-dark-muted`.
- **Panel derecho** `--color-bg`: formulario de **400 px** de ancho centrado vertical y horizontalmente.
  - H1, Subtítulo, campos, botón principal a todo el ancho, enlace centrado debajo ("¿Aún no tiene cuenta? **Crear una cuenta**").

### 7.2 Autenticación — teléfono (derivado; sin mockup)

- El panel oscuro se reduce a una franja superior con el logotipo (sin display ni onda) o se oculta.
- El formulario ocupa el ancho completo con 16 px de margen lateral.

### 7.3 Aplicación — escritorio (M03 a M08)

```
┌────────────┬──────────────────────────────────────────────────┐
│ Logotipo   │  H1 título                    [+ Nuevo record.]  │
│            │  Subtítulo                                       │
│ ▌Inicio    │                                                  │
│  Adultos   │  [Filtros]                                       │
│  Recordat. │  ┌────────────────────────────────────────────┐  │
│  Historial │  │ Tarjeta / tabla                            │  │
│            │  └────────────────────────────────────────────┘  │
│ ────────── │                                                  │
│ Nombre     │                                                  │
│ correo     │                                                  │
│ Cerrar ses.│                                                  │
└────────────┴──────────────────────────────────────────────────┘
   248 px                  contenido fluido, padding 40 px
```

- **Barra lateral** fija de **248 px**, fondo blanco, borde derecho 1 px `--color-border`, padding 24 px.
  - Ítems de menú: alto 48 px, icono 24 px + texto 18 px, 16 px entre icono y texto, 8 px entre ítems.
  - **Ítem activo:** fondo `--color-primary-soft`, barra izquierda de 3 px `--color-primary`, texto e icono `--color-primary-strong` en 600.
  - **Pie:** separador 1 px, nombre (Cuerpo fuerte), correo (Pequeño) y enlace "Cerrar sesión".
- **Área de contenido:** fondo `--color-bg`, padding 40 px; encabezado con H1 + Subtítulo a la izquierda y la acción principal a la derecha; 32 px hasta el primer bloque.

### 7.4 Aplicación — teléfono (M09, 390 px)

```
┌──────────────────────────┐
│ [▣] Recordatorios de voz │  encabezado 56 px, blanco, borde inferior
├──────────────────────────┤
│ H1                       │
│ [ Botón ancho completo ] │
│ ┌──────────────────────┐ │
│ │ Tarjeta              │ │  contenido con 16 px de margen
│ └──────────────────────┘ │
│                          │
├──────────────────────────┤
│ ⌂     👥     🔔     ⏱   │  barra inferior ≈ 68 px, fija
│Inicio Adultos Record. Hist│
└──────────────────────────┘
```

- **Encabezado** superior fijo con el logotipo, sin menú hamburguesa.
- **Barra inferior** fija con las cuatro secciones: icono arriba, etiqueta abajo. Ítem activo con icono y texto `--color-primary-strong` y un indicador superior de 32 × 3 px `--color-primary`.
- Las tablas se transforman en **lista de tarjetas** (una por fila):
  - Fila 1: "Cuándo" en negrita a la izquierda, insignia a la derecha.
  - Fila 2: adulto mayor.
  - Fila 3 (opcional): mensaje en Pequeño.
  - En recordatorios, acciones "Editar" / "Eliminar" al pie de la tarjeta (sin mockup; derivado de M06).
- Botones principales a todo el ancho. La acción "Nuevo recordatorio" aparece en Inicio como botón ancho bajo el saludo.
- El contenido deja espacio inferior igual al alto de la barra para no quedar oculto.

### 7.5 Puntos de quiebre

| Rango | Diseño |
|---|---|
| ≥ 1024 px | Barra lateral + tablas (M03–M08) |
| 768 – 1023 px | Diseño de teléfono con contenido centrado, ancho máximo 720 px (derivado) |
| < 768 px | Diseño de teléfono (M09) |

En ningún ancho debe aparecer desplazamiento horizontal.

---

## 8. Pantallas

### M01 · Inicio de sesión (HU-001)

- Layout 7.1. Display "Un mensaje a su hora, con voz." · Lead "Programe un recordatorio y el sistema llama por teléfono a su adulto mayor y se lo lee en voz alta." · onda de voz.
- Formulario: H1 "Iniciar sesión" · Subtítulo "Ingrese con su correo y su contraseña." · campos "Correo electrónico" y "Contraseña" · botón "Iniciar sesión" · "¿Aún no tiene cuenta? Crear una cuenta".
- Error de credenciales: aviso de error sobre el botón con el texto definido en las reglas de negocio.

### M02 · Registro de cuenta (HU-001)

- Layout 7.1. Display "Cree su cuenta en un minuto." · Lead "Con ella podrá registrar a sus adultos mayores y programar sus recordatorios." (sin onda).
- Formulario: H1 "Crear una cuenta" · Subtítulo "Todos los campos son obligatorios." · "Nombre", "Correo electrónico", "Contraseña" (ayuda "Use al menos 8 caracteres.") · botón "Crear cuenta" · "¿Ya tiene cuenta? Iniciar sesión".
- El mockup muestra el **estado de error** del correo: borde rojo y "⚠ Este correo ya tiene una cuenta. Inicie sesión o use otro correo."

### M03 · Panel de inicio (HU-007)

- Encabezado: H1 "Buenos días, Carolina" (saludo según la hora: Buenos días / Buenas tardes / Buenas noches) · Subtítulo "Estas son las próximas llamadas programadas." · botón "+ Nuevo recordatorio" a la derecha.
- Tres tarjetas KPI: "Llamadas programadas", "Adultos mayores registrados", "Última llamada" (con insignia y detalle).
- Tarjeta-tabla "Próximas llamadas" con columnas Cuándo · Adulto mayor · Mensaje · Estado.

### M04 · Adultos mayores (HU-002)

- H1 "Adultos mayores" · Subtítulo "Personas a las que se les enviarán los recordatorios. Ellas solo reciben la llamada; no necesitan una cuenta."
- Dos columnas (≈ 60 / 40, 40 px de separación):
  - Izquierda: aviso de éxito (cuando aplica) + tabla Nombre · Teléfono (nombre en negrita; teléfono agrupado "+593 99 000 0101").
  - Derecha: tarjeta "Agregar adulto mayor" con "Nombre completo", "Número de teléfono" y botón "Guardar perfil" (ancho según contenido).
- El mockup muestra el **error de teléfono** con el ejemplo de formato con código de país.
- En teléfono: el formulario pasa encima de la lista (derivado).

### M05 · Nuevo recordatorio (HU-003)

- H1 "Nuevo recordatorio" · Subtítulo "Elija a quién llamar, cuándo y qué mensaje escuchará."
- Dos columnas (≈ 55 / 45, 44 px de separación):
  - Izquierda: tarjeta con "Adulto mayor" (selector), "Fecha" y "Hora" lado a lado, "Mensaje" (área de texto) con zona horaria y contador, botones "Guardar recordatorio" + "Cancelar".
  - Derecha: tarjeta de vista previa (§6.11), alineada arriba, sin estirarse a la altura del formulario.
- La misma pantalla sirve para **editar**, con H1 "Editar recordatorio" y el botón "Guardar cambios" (derivado).

### M06 · Mis recordatorios (HU-004)

- H1 "Mis recordatorios" · Subtítulo "Solo se pueden cambiar los que todavía no se han realizado." · botón "+ Nuevo recordatorio".
- Filtro "Adulto mayor: Todos ▼".
- Tabla Cuándo · Adulto mayor · Mensaje · Acciones (Editar / Eliminar).
- Formato de "Cuándo": "Hoy, 8:00 a. m.", "Mañana, 8:00 a. m.", "Vie 16 oct, 6:30 p. m.".

### M07 · Confirmación para eliminar (HU-004)

- Diálogo §6.10 sobre M06 atenuada.

### M08 · Historial de llamadas (HU-006)

- H1 "Historial de llamadas" · Subtítulo "Aquí ve si el mensaje llegó. Las llamadas más recientes aparecen primero."
- Filtros "Adulto mayor: Todos ▼" y "Estado: Todos ▼".
- Tabla Cuándo · Adulto mayor · Mensaje (truncado) · Estado (insignia).
- Nota al pie de la tabla en Pequeño: "Estados posibles: En cola, Sonando, En curso, Completada, Ocupado, Sin respuesta, Fallida y Cancelada."

### M09 · Vista en teléfono (HU-007)

- Tres pantallas a 390 px: Inicio, Nuevo recordatorio e Historial, con el layout 7.4.
- Inicio: saludo, botón ancho "+ Nuevo recordatorio", "Próximas llamadas" (H2 de 18 px) y tarjetas.
- Nuevo recordatorio: campos apilados, vista previa compacta y botón ancho "Guardar recordatorio".
- Historial: filtros abreviados y tarjetas con insignia.

---

## 9. Contenido y formato

- **Idioma:** español; trato de **usted** ("Ingrese", "Elija", "Use al menos…").
- **Tono:** claro, breve y concreto; sin jerga técnica (decir "llamada", no "request"; "Sin respuesta", no "no-answer").
- **Horas:** formato de 12 horas con "a. m." / "p. m." (con espacio y puntos): "8:00 a. m.".
- **Fechas relativas:** "Hoy", "Mañana", "Ayer"; fuera de ese rango, día abreviado + fecha: "Lun 12 oct", "Vie 16 oct".
- **Fecha completa** (formulario y vista previa): "miércoles, 14 de octubre de 2026" / "miércoles 14 de octubre, 8:00 a. m.".
- **Teléfonos:** mostrar agrupados para lectura: "+593 99 000 0101".
- **Separador de metadatos:** punto medio con espacios " · " ("Rosa Elena Vera · +593 99 000 0101").
- **Mensajes citados:** comillas angulares «…».
- **Títulos de diálogo:** pregunta directa; botones con verbo + objeto.

---

## 10. Accesibilidad

- Contraste de texto ≥ 4.5:1 en todos los pares de §2.3.
- **Borde de los campos:** `#8DA2B2` da 2.6:1 sobre blanco, por debajo del 3:1 que WCAG 1.4.11 pide para componentes. Se recomienda oscurecerlo a **`#7A8FA0`** (3.35:1 sobre blanco, 3.0:1 sobre `#EEF3F6`) manteniendo el mismo tono.
- Etiquetas visibles asociadas a cada campo; los mensajes de error se asocian al campo y se anuncian al aparecer.
- Estados con texto + color + punto, nunca solo color.
- Foco de teclado siempre visible (anillo de 2 px `--color-primary`).
- Objetivos táctiles de al menos 44 × 44 px (campos y botones de 48 px).
- El diálogo atrapa el foco mientras está abierto y lo devuelve al enlace "Eliminar" al cerrarse.
- Elementos decorativos (onda, iconos con texto) ocultos a lectores de pantalla.
- Los avisos de éxito se anuncian de forma no intrusiva.
- Respetar `prefers-reduced-motion` en cualquier animación.

---

## 11. Ajustes necesarios sobre el proyecto actual

El repositorio contiene la plantilla inicial de Vite. Para aplicar este diseño habrá que:

| Archivo | Situación actual | Debe quedar |
|---|---|---|
| `index.html` | `lang="en"`, título "proyecto-1", favicon de Vite | `lang="es"`, título "Recordatorios de voz", favicon con el logotipo de teléfono |
| `src/index.css` | Tokens de la plantilla (`--accent: #aa3bff`, etc.), modo oscuro, `#root` de 1126 px centrado con `text-align: center` | Tokens de §2–§5, solo tema claro, `#root` a ancho completo y texto alineado a la izquierda, fuente Inter |
| `src/App.css` y `src/assets/*` | Estilos y recursos de la demostración de Vite | Eliminar; sustituir por los estilos de los componentes |
| `public/icons.svg` | Iconos de redes sociales de la plantilla | Sustituir por los iconos de §4 |
