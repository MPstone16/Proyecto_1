# Reglas de negocio — Recordatorios de voz

> Aplicación web para la gestión y automatización de recordatorios mediante llamadas de voz dirigidas a adultos mayores.
>
> **Fuente:** `HU_ProductBacklog_SprintBacklog.docx` (HU-001 a HU-007, Product Backlog y Sprint Backlog).
> **Autor del proyecto:** Adrián Mateo Piedra Analuca.
> **Alcance de este documento:** qué debe hacer el sistema y bajo qué condiciones. El aspecto visual está en [`DISENO.md`](./DISENO.md).

---

## 1. Convenciones del documento

- Cada regla tiene un identificador `RN-<módulo>-<n>` y la historia de usuario de la que proviene.
- **Origen = HU-00X:** la regla aparece literalmente (o casi) en los criterios de aceptación.
- **Origen = Derivada:** la regla no está escrita en las HU, pero se desprende de ellas o del Sprint Backlog y es necesaria para que las HU se cumplan. Se marca así para que pueda revisarse.
- "Debe" indica obligatorio; "no debe" indica prohibido.

---

## 2. Contexto técnico (según el proyecto actual)

| Capa | Estado en el repositorio | Tecnología |
|---|---|---|
| Frontend | **Existe** (plantilla inicial de Vite) | React 19 + TypeScript 6 + Vite 8, ESLint 10 |
| Autenticación | Por integrar (Sprint 2) | Firebase Authentication (correo y contraseña) |
| Base de datos | Por integrar (Sprint 0) | Cloud Firestore |
| Backend / API | **No existe todavía** (Sprint 0 lo planifica) | Node.js + Express + Firebase Admin SDK |
| Telefonía y voz | Por integrar (Sprint 1) | Twilio Programmable Voice, TwiML `<Say>` en español |
| Orquestación | Por integrar (Sprint 1) | Función programada que dispara las llamadas |

Consecuencias para las reglas:

- Las variables de entorno que el navegador puede leer llevan el prefijo `VITE_` (convención de Vite). Solo la configuración pública de Firebase va en el frontend.
- Las credenciales de Twilio y de Firebase Admin **nunca** deben llegar al navegador: solo las usa el backend (ver `.env.local`).
- El archivo `.env.local` ya está excluido del control de versiones por la regla `*.local` del `.gitignore`.

---

## 3. Actores

| Actor | Descripción | ¿Usa la plataforma? |
|---|---|---|
| **Familiar o cuidador** | Persona que se registra, crea perfiles de adultos mayores y programa recordatorios. | Sí. Es el único usuario con cuenta. |
| **Adulto mayor** | Persona que recibe la llamada con el mensaje de voz. | **No.** No tiene cuenta, no inicia sesión y no existe ninguna pantalla para él. |
| **Sistema** | Proceso automático que ejecuta las llamadas a la hora programada y registra su resultado. | Actúa en segundo plano. |
| **Plataforma de telefonía (Twilio)** | Servicio externo que realiza la llamada y notifica su estado. | Externo. |

---

## 4. Glosario

| Término | Definición |
|---|---|
| **Perfil de adulto mayor** | Registro con nombre y teléfono de la persona que recibirá los recordatorios. No es una cuenta de usuario. |
| **Recordatorio** | Mensaje de texto programado para una fecha y hora concretas, dirigido a un adulto mayor. |
| **Llamada** | Ejecución de un recordatorio: llamada saliente que lee el texto con voz sintetizada. |
| **E.164** | Formato internacional de número telefónico: `+` seguido del código de país y el número, sin espacios ni ceros iniciales. Ej.: `+593990000101`. |
| **Token de identidad** | ID token que emite Firebase Authentication al iniciar sesión y que el backend verifica en cada solicitud. |
| **Función programada** | Proceso que se ejecuta periódicamente para buscar recordatorios cuya hora llegó. |
| **Callback de estado** | Notificación HTTP que Twilio envía al backend cada vez que cambia el estado de una llamada. |

---

## 5. Reglas por módulo

### 5.1 Autenticación y sesión (HU-001)

| ID | Regla | Origen |
|---|---|---|
| RN-AUT-01 | El registro debe solicitar **nombre**, **correo electrónico** y **contraseña**. Todos son obligatorios. | HU-001 |
| RN-AUT-02 | La contraseña debe tener **al menos 8 caracteres**. | HU-001 |
| RN-AUT-03 | El correo debe tener un formato válido antes de enviarse. | HU-001 |
| RN-AUT-04 | Si el correo ya está registrado, el sistema debe indicarlo con un mensaje claro y ofrecer ir a iniciar sesión. Mensaje: *"Este correo ya tiene una cuenta. Inicie sesión o use otro correo."* | HU-001 |
| RN-AUT-05 | Si el correo o la contraseña son incorrectos al iniciar sesión, el mensaje debe ser exactamente *"Correo o contraseña incorrectos"*, **sin precisar cuál de los dos falló**. | HU-001 |
| RN-AUT-06 | Tras un inicio de sesión exitoso, el frontend debe enviar el token de identidad en **cada** solicitud al backend (cabecera `Authorization: Bearer <token>`). | HU-001 |
| RN-AUT-07 | El backend debe verificar el token en cada solicitud con Firebase Admin SDK. Una solicitud sin token o con un token inválido o expirado debe recibir **401 No autorizado**. | HU-001 |
| RN-AUT-08 | Las pantallas internas (Inicio, Adultos mayores, Recordatorios, Historial) solo se muestran con sesión iniciada. Sin sesión, el sistema redirige a **Iniciar sesión**. | HU-001 |
| RN-AUT-09 | Al cerrar sesión, el sistema vuelve a **Iniciar sesión** y las pantallas internas dejan de ser accesibles (incluido el botón "atrás" del navegador). | HU-001 |
| RN-AUT-10 | El nombre del familiar se guarda en su perfil de usuario y se usa en el saludo del panel de inicio (*"Buenos días, Carolina"*). | Derivada |
| RN-AUT-11 | Un usuario recién registrado queda con la sesión iniciada y entra al panel de inicio. | Derivada |

### 5.2 Perfil del adulto mayor (HU-002)

| ID | Regla | Origen |
|---|---|---|
| RN-ADM-01 | El **nombre completo** y el **número de teléfono** son obligatorios. | HU-002 |
| RN-ADM-02 | El teléfono debe validarse y guardarse en formato **E.164** (p. ej. `+593990000303`). | HU-002 |
| RN-ADM-03 | Si el teléfono no es válido, el sistema explica cómo escribirlo. Mensaje: *"Escriba el número con el código del país, por ejemplo +593 99 000 0303."* | HU-002 |
| RN-ADM-04 | El usuario puede escribir el número con espacios; el sistema los elimina al normalizar. Un número local con cero inicial (`0990000303`) se rechaza con el mensaje de RN-ADM-03, no se corrige en silencio. | Derivada (Sprint 1: "validar y normalizar en E.164") |
| RN-ADM-05 | Al guardar, el perfil aparece en la lista **Adultos mayores** y queda disponible en el selector de destinatario de los recordatorios. Se confirma con *"Perfil de <nombre> guardado."* | HU-002 |
| RN-ADM-06 | Cada familiar o cuidador ve **únicamente** los perfiles que él mismo creó. El backend filtra siempre por el `uid` del token, nunca por un identificador enviado por el cliente. | HU-002 |
| RN-ADM-07 | El perfil **no** crea una cuenta de acceso: el adulto mayor no inicia sesión en la plataforma. | HU-002 |
| RN-ADM-08 | Las HU solo exigen **crear y consultar** perfiles. Editar o eliminar un perfil queda fuera del alcance actual (ver §9). | Derivada |

### 5.3 Creación de recordatorios (HU-003)

| ID | Regla | Origen |
|---|---|---|
| RN-REC-01 | El formulario pide **adulto mayor destinatario**, **fecha**, **hora** y **texto del mensaje**. Todos son obligatorios. | HU-003 |
| RN-REC-02 | El destinatario solo puede ser un adulto mayor del propio familiar (RN-ADM-06). | Derivada |
| RN-REC-03 | No se permite programar un recordatorio con una fecha y hora que **ya pasaron**. La validación se hace en el frontend y se **repite en el backend**. | HU-003 |
| RN-REC-04 | El texto del mensaje tiene un **máximo de 250 caracteres**. El formulario muestra cuántos quedan (*"Quedan 169 de 250 caracteres"*). | HU-003 |
| RN-REC-05 | El texto no puede estar vacío ni contener solo espacios. | Derivada |
| RN-REC-06 | Antes de guardar, el formulario muestra una **vista previa** ("Así sonará la llamada") con el texto tal como se leerá, el destinatario, la fecha, la hora y la indicación "Voz sintetizada en español". | HU-003 |
| RN-REC-07 | La hora se interpreta en la **zona horaria de Ecuador** (`America/Guayaquil`, GMT-5, sin horario de verano). El formulario lo indica: *"Zona horaria: Ecuador (GMT-5)"*. | HU-003 |
| RN-REC-08 | La hora se maneja con **precisión de minuto**: segundos y milisegundos se fijan en 0. | HU-003 |
| RN-REC-09 | La fecha y hora se almacenan como instante absoluto (UTC / `Timestamp` de Firestore) calculado desde la hora de Ecuador, para que la comparación con la hora del servidor no dependa de la zona del servidor. | Derivada |
| RN-REC-10 | Al guardar, el sistema confirma con un mensaje y el recordatorio aparece en la lista con estado **"Programado"**. | HU-003 |

### 5.4 Gestión de recordatorios (HU-004)

| ID | Regla | Origen |
|---|---|---|
| RN-GES-01 | La lista muestra los recordatorios **ordenados por fecha y hora** (el más próximo primero), con adulto mayor, fecha, hora y el **inicio del texto** del mensaje. | HU-004 |
| RN-GES-02 | La lista se puede **filtrar por adulto mayor** (valor por defecto: "Todos"). | HU-004 |
| RN-GES-03 | La edición permite cambiar **fecha, hora y texto** con **las mismas validaciones** de la creación (RN-REC-03 a RN-REC-09). | HU-004 |
| RN-GES-04 | Solo se pueden modificar o eliminar recordatorios que **todavía no se han ejecutado** (estado "Programado"). El backend lo verifica dentro de una transacción para evitar editar uno que la función programada está procesando en ese momento. | HU-004 |
| RN-GES-05 | Antes de eliminar, el sistema pide **confirmación explícita** mostrando qué recordatorio se eliminará. Si se confirma, la llamada **ya no se realiza**. | HU-004 |
| RN-GES-06 | Los cambios se reflejan en la lista **de inmediato**, sin recargar la página. | HU-004 |
| RN-GES-07 | Si no hay recordatorios, la pantalla lo explica e **invita a crear el primero**. | HU-004 |
| RN-GES-08 | La lista "Mis recordatorios" muestra solo recordatorios pendientes; los ya ejecutados se consultan en **Historial**. | Derivada (mockup M06: "Solo se pueden cambiar los que todavía no se han realizado") |
| RN-GES-09 | La HU no incluye cambiar el destinatario de un recordatorio existente; para otro adulto mayor se crea un recordatorio nuevo. | Derivada |

### 5.5 Llamadas automáticas (HU-005)

| ID | Regla | Origen |
|---|---|---|
| RN-LLA-01 | Una **función programada** revisa en cada ejecución los recordatorios cuya fecha y hora **ya llegaron** y que **todavía no se han procesado**. | HU-005 |
| RN-LLA-02 | La función se ejecuta **cada minuto**, coherente con la precisión de minuto de RN-REC-08. | Derivada |
| RN-LLA-03 | Por cada recordatorio, el sistema solicita a Twilio una llamada con: teléfono de destino en **E.164**, **número de origen** (el número Twilio del proyecto) e **instrucciones TwiML** para leer el texto **en español** con voz sintetizada (`<Say language="es-...">`). | HU-005 |
| RN-LLA-04 | **Cada recordatorio genera una sola llamada**, aunque la función se ejecute varias veces o en paralelo. El recordatorio se marca como procesado (en una transacción) **antes** de solicitar la llamada. | HU-005 |
| RN-LLA-05 | La llamada es **saliente y unidireccional**: el sistema no espera ni recoge respuesta del adulto mayor (sin `<Gather>`, sin grabación). | HU-005 |
| RN-LLA-06 | El sistema recibe el estado de la llamada mediante el **callback de estado** de Twilio y guarda cada cambio con su **fecha y hora**. | HU-005 |
| RN-LLA-07 | Si Twilio **rechaza** la solicitud (número no válido, destino no habilitado, saldo, etc.), la llamada se registra como **Fallida** junto con el **motivo** (código y mensaje de error). | HU-005 |
| RN-LLA-08 | En esta versión del prototipo **no se realizan reintentos automáticos**. | HU-005 |
| RN-LLA-09 | El endpoint del callback de estado debe validar la firma `X-Twilio-Signature` para aceptar solo notificaciones legítimas de Twilio. No usa el token de Firebase (lo llama Twilio, no el familiar). | Derivada (seguridad) |
| RN-LLA-10 | Un callback puede llegar repetido o desordenado: un estado final (Completada, Ocupado, Sin respuesta, Fallida, Cancelada) no debe ser sobrescrito por un estado intermedio posterior. | Derivada |
| RN-LLA-11 | La cuenta de Twilio debe tener **habilitado el destino Ecuador** (Geo Permissions). Con una cuenta de prueba, solo se puede llamar a números verificados y Twilio antepone un aviso al mensaje. | Derivada (Sprint 1) |

### 5.6 Estado e historial de llamadas (HU-006)

| ID | Regla | Origen |
|---|---|---|
| RN-HIS-01 | El historial muestra las llamadas **de la más reciente a la más antigua**, con adulto mayor, fecha y hora, texto del mensaje y estado. | HU-006 |
| RN-HIS-02 | Los estados se muestran en **español claro** según la tabla de §6.2. | HU-006 |
| RN-HIS-03 | Cada estado se distingue por su **texto** y no solo por su color. | HU-006 |
| RN-HIS-04 | El historial se puede filtrar **por adulto mayor** y **por estado** (ambos combinables, por defecto "Todos"). | HU-006 |
| RN-HIS-05 | El familiar consulta **únicamente** las llamadas de sus propios recordatorios. | HU-006 |
| RN-HIS-06 | Si todavía no hay llamadas, la pantalla lo explica en lugar de mostrarse vacía. | HU-006 |
| RN-HIS-07 | Las llamadas fallidas pueden mostrar su motivo en lenguaje claro (p. ej. *"El número no está habilitado para recibir llamadas"*), nunca el código técnico crudo como único texto. | Derivada |

### 5.7 Interfaz y navegación (HU-007)

| ID | Regla | Origen |
|---|---|---|
| RN-UI-01 | El menú principal tiene **cuatro secciones**: Inicio, Adultos mayores, Recordatorios e Historial. | HU-007 |
| RN-UI-02 | La pantalla de inicio muestra las **próximas llamadas** y un acceso directo a **"Nuevo recordatorio"**. | HU-007 |
| RN-UI-03 | En un teléfono, **ninguna pantalla obliga a desplazarse horizontalmente** y el menú se adapta al ancho disponible. | HU-007 |
| RN-UI-04 | El texto mantiene un contraste mínimo de **4.5:1** con su fondo. | HU-007 |
| RN-UI-05 | Los mensajes de error explican **qué ocurrió y cómo corregirlo**; los formularios tienen **etiquetas visibles** en cada campo. | HU-007 |
| RN-UI-06 | Las acciones que eliminan información **piden confirmación**. | HU-007 |
| RN-UI-07 | Toda la interfaz está en español y trata al usuario de **usted**. | Derivada (mockups) |

---

## 6. Ciclos de vida y estados

### 6.1 Recordatorio

```
            crear                      la función programada lo toma
  (nuevo) ────────► Programado ─────────────────────────────────► Procesado
                     │   ▲                                         (genera 1 llamada)
              editar │   │
                     └───┘
                     │
            eliminar │ (con confirmación)
                     ▼
                 Eliminado (la llamada no se realiza)
```

| Estado | ¿Editable? | ¿Eliminable? | ¿Visible en "Mis recordatorios"? |
|---|---|---|---|
| Programado | Sí | Sí | Sí |
| Procesado | No | No | No (se ve en Historial) |

> "Procesado" es un estado interno derivado de HU-004/HU-005 ("ya se ha ejecutado"); al usuario se le muestra el estado de la llamada asociada.

### 6.2 Llamada (estados de Twilio → texto al usuario)

| Estado Twilio | Texto mostrado | Tipo | Significado |
|---|---|---|---|
| `queued` | **En cola** | Intermedio | Twilio aceptó la solicitud y espera para marcar. |
| `ringing` | **Sonando** | Intermedio | El teléfono del adulto mayor está sonando. |
| `in-progress` | **En curso** | Intermedio | El adulto mayor contestó y se está leyendo el mensaje. |
| `completed` | **Completada** | Final | La llamada se contestó y terminó con normalidad. |
| `busy` | **Ocupado** | Final | La línea estaba ocupada. |
| `no-answer` | **Sin respuesta** | Final | Sonó y nadie contestó. |
| `failed` | **Fallida** | Final | No se pudo realizar (incluye solicitudes rechazadas, RN-LLA-07). |
| `canceled` | **Cancelada** | Final | La llamada se canceló antes de conectarse. |

Cada cambio de estado se guarda con su fecha y hora (RN-LLA-06). El estado mostrado en el historial es el último estado válido según RN-LLA-10.

---

## 7. Modelo de datos conceptual (Cloud Firestore)

Propuesta derivada de las HU para la tarea "Diseñar el modelo de datos en Cloud Firestore" (Sprint 0). Describe entidades y campos, no implementación.

| Entidad | Campos | Reglas asociadas |
|---|---|---|
| **usuario** (familiar o cuidador) | `uid` (de Firebase Auth), `nombre`, `correo`, `creadoEn` | RN-AUT-01, RN-AUT-10 |
| **adultoMayor** | `id`, `uidPropietario`, `nombreCompleto`, `telefonoE164`, `creadoEn` | RN-ADM-01 a RN-ADM-07 |
| **recordatorio** | `id`, `uidPropietario`, `adultoMayorId`, `mensaje` (≤ 250), `fechaHoraProgramada` (Timestamp, minuto exacto), `estado` (`programado` / `procesado`), `procesadoEn`, `creadoEn`, `actualizadoEn` | RN-REC-*, RN-GES-*, RN-LLA-04 |
| **llamada** | `id`, `uidPropietario`, `recordatorioId`, `adultoMayorId`, `telefonoDestino`, `mensaje` (copia), `twilioCallSid`, `estado`, `historialEstados[]` (`estado`, `fechaHora`), `motivoFallo`, `creadoEn` | RN-LLA-03 a RN-LLA-10, RN-HIS-* |

Notas:

- `uidPropietario` en todas las entidades permite aplicar RN-ADM-06, RN-HIS-05 y las reglas de seguridad de Firestore.
- La llamada guarda una **copia** del mensaje y del teléfono usados, para que el historial refleje lo que realmente se envió.
- Consultas que necesitan índice compuesto: recordatorios por `estado` + `fechaHoraProgramada` (función programada) y por `uidPropietario` + `fechaHoraProgramada` (lista).

---

## 8. Reglas de seguridad y privacidad

| ID | Regla | Origen |
|---|---|---|
| RN-SEG-01 | Toda ruta del backend (excepto el callback de Twilio) exige token válido (RN-AUT-07). | HU-001 |
| RN-SEG-02 | El backend determina el propietario con el `uid` del token; nunca confía en un `uid` enviado en el cuerpo o la URL. | Derivada |
| RN-SEG-03 | Acceder a un recurso ajeno responde igual que si no existiera (404), para no revelar su existencia. | Derivada |
| RN-SEG-04 | Las credenciales de Twilio y la cuenta de servicio de Firebase Admin solo viven en el backend. | Derivada |
| RN-SEG-05 | Los datos de los mockups (nombres, teléfonos, correos) son ficticios y no deben usarse como datos reales. | Documento de mockups |

---

## 9. Fuera de alcance en esta versión

- Cualquier pantalla o cuenta para el adulto mayor (RN-ADM-07).
- Respuesta o interacción del adulto mayor durante la llamada (RN-LLA-05).
- Reintentos automáticos de llamadas fallidas (RN-LLA-08).
- Recordatorios recurrentes (diarios, semanales): las HU definen recordatorios de una sola fecha y hora.
- Editar o eliminar perfiles de adultos mayores (RN-ADM-08).
- Recuperación de contraseña: no aparece en las HU.
- SMS, WhatsApp u otros canales distintos de la llamada de voz.

---

## 10. Trazabilidad con el Product Backlog y el Sprint Backlog

| HU | Historia | Prioridad | Riesgo | Sprint(s) | Reglas |
|---|---|---|---|---|---|
| HU-001 | Registrarse, iniciar y cerrar sesión | Alta | Medio | 2 | RN-AUT-*, RN-SEG-01 |
| HU-002 | Gestionar el perfil del adulto mayor | Alta | Bajo | 1 y 2 | RN-ADM-* |
| HU-003 | Crear un recordatorio de voz | Alta | Medio | 2 | RN-REC-* |
| HU-004 | Consultar, modificar y eliminar recordatorios | Alta | Medio | 2 | RN-GES-* |
| HU-005 | Enviar llamadas automáticas y registrar su resultado | Alta | **Alto** | 1 y 3 | RN-LLA-* |
| HU-006 | Consultar el estado y el historial de llamadas | Media | Medio | 3 | RN-HIS-* |
| HU-007 | Usar la aplicación de forma clara desde cualquier dispositivo | Media | Bajo | 2, 3 y 4 | RN-UI-* |

| Sprint | Semanas | Enfoque | Horas |
|---|---|---|---|
| Sprint 0 | 1–2 | Análisis, diseño, modelo de datos, proyecto Express y Firebase | 40 h |
| Sprint 1 | 3–4 | Twilio Programmable Voice, E.164, función programada sin duplicados | 40 h |
| Sprint 2 | 5–6 | React con rutas, autenticación, perfiles, crear y gestionar recordatorios | 40 h |
| Sprint 3 | 7–8 | Callback de estado, historial, menú e inicio, integración completa | 40 h |
| Sprint 4 | 9–10 | Pruebas funcionales e integración, latencia de llamadas, despliegue, usabilidad | 40 h |
| Sprint 5 | 11–12 | Informe del Trabajo de Integración Curricular | 40 h |
| **Total** | | | **240 h** |

---

## 11. Criterio de medición (Sprint 4)

- **Latencia de llamada:** diferencia entre `fechaHoraProgramada` y el primer estado registrado de la llamada (`queued`). Con una función que corre cada minuto, la latencia esperada está entre 0 y ~60 s más el tiempo de respuesta de Twilio.

---

## 12. Puntos pendientes de decisión

1. **Backend:** el repositorio solo tiene el frontend. Falta decidir si el backend Express vive en una carpeta del mismo repositorio o en uno aparte, y dónde corre la función programada (Cloud Functions con `onSchedule`, Cloud Scheduler o un cron en el servidor Express).
2. **Voz de Twilio:** elegir la voz concreta en español (`es-MX`, `es-US` o una voz neural de Amazon Polly/Google) tras la prueba de concepto del Sprint 1.
3. **Etiqueta del menú en teléfono:** el mockup M09 abrevia "Adultos mayores" a "Adultos"; RN-UI-01 y el documento de mockups piden los mismos nombres en ambos dispositivos. Confirmar cuál prevalece.
