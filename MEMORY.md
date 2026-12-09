# MEMORY — Recordatorios de voz

## Estado actual
- Sprint en curso: Sprint 4 (pruebas y despliegue). Llamadas reales hechas el 2026-11-06 (4 completadas con la plantilla de la cuenta de prueba, 2 rechazadas).
- Última actualización: 2026-12-08
- Siguiente paso: activar una cuenta de pago de Twilio (la cuenta de prueba venció: código 20003) y repetir una llamada real con `TWILIO_CUENTA_PRUEBA=false`.

## Cómo ejecutar
- Frontend: `npm run dev` (raíz) → http://localhost:5173 (proxy `/api` → 3001).
- Backend: `cd server && npm start` (lee `../.env.local`; arranca la función programada).
- Proveedor de llamadas: `PROVEEDOR_VOZ` en `.env.local` (`infobip` o `twilio`; por defecto `twilio`). Al cambiarlo hay que reiniciar el backend.
- Despliegue (Vercel, proyecto `recordatorios-de-voz`, https://recordatorios-de-voz.vercel.app): `npm run build:vercel` y luego `vercel deploy --prebuilt --prod`. En la nube no corre el temporizador: un programador externo llama a `GET /tareas/procesar` con `Authorization: Bearer <CRON_SECRET>`.
- Aviso de estado: ngrok apuntando al puerto 3001. La URL va en `INFOBIP_NOTIFY_URL` (Infobip) o en `TWILIO_STATUS_CALLBACK_URL` (Twilio).

## Avance por historia de usuario
| HU | Reglas cubiertas | Reglas pendientes | Estado |
|---|---|---|---|
| HU-001 | RN-AUT-01 … RN-AUT-11, RN-SEG-01, RN-SEG-02 | — | Terminada |
| HU-002 | RN-ADM-01 … RN-ADM-08 | — | Terminada |
| HU-003 | RN-REC-01 … RN-REC-10 | — | Terminada |
| HU-004 | RN-GES-01 … RN-GES-09, RN-SEG-03 | — | Terminada |
| HU-005 | RN-LLA-01 … RN-LLA-10 | RN-LLA-11 (configuración de la cuenta Twilio); prueba con llamada real | Implementada, falta prueba real |
| HU-006 | RN-HIS-01 … RN-HIS-07 | — | Terminada |
| HU-007 | RN-UI-01 … RN-UI-07 | Revisión de usabilidad (Sprint 4) | Terminada |

## Registro de trabajo
### 2026-11-05 — Lectura de documentos y decisiones iniciales
- Reglas: §12 de REGLAS_DE_NEGOCIO.md; DISENO.md §2.1 / §10.
- Qué se hizo: se leyeron CLAUDE.md, REGLAS_DE_NEGOCIO.md y DISENO.md; se consultaron al responsable los 3 puntos de §12 y la contradicción del borde de campo. Se actualizó el token `--color-border-input` en DISENO.md (aprobado).
- Archivos: docs/DISENO.md, MEMORY.md.
- Verificación: no aplica (sin código).
- Pendiente: empezar la Tarea 1.

### 2026-11-05 — Tarea 1: base visual y esqueleto de navegación
- Reglas: RN-UI-01, RN-UI-03, RN-UI-04, RN-UI-07; DISENO §2–§7, §11.
- Qué se hizo: tokens de color, tipografía, espaciado, radios y medidas en `src/index.css` (solo tema claro); estilos de todos los componentes de §6 y layouts de §7 con puntos de quiebre de §7.5; `index.html` en español con título y favicon de teléfono; se eliminaron los recursos de la plantilla de Vite (`App.css`, `src/assets/*`, `public/icons.svg`); logotipo, onda de voz y menú de cuatro secciones (barra lateral ≥ 1024 px, barra inferior < 1024 px); rutas con React Router.
- Dependencias nuevas: `react-router` (rutas, Sprint 2), `lucide-react` (iconos de línea, DISENO §4), `@fontsource/inter` (fuente Inter local, DISENO §3).
- Archivos: index.html, public/favicon.svg, src/index.css, src/main.tsx, src/App.tsx, src/componentes/{Logo,OndaVoz,Menu,AppLayout}.tsx.
- Verificación: lint ✔ / build ✔ / prueba manual: pendiente de revisión visual en navegador.
- Pendiente: pie de la barra lateral (nombre, correo, "Cerrar sesión") se añade con HU-001.

### 2026-11-05 — Tarea 2: backend base en server/
- Reglas: RN-AUT-07, RN-SEG-01, RN-SEG-02, RN-SEG-04, RN-AUT-10 (guardar nombre).
- Qué se hizo: paquete `server/` (Node 25 ejecuta TypeScript directamente, `--env-file=../.env.local`); Firebase Admin; middleware que verifica el token en todas las rutas `/api` y toma el `uid` del token; `POST /api/usuario` guarda `usuarios/{uid}` con `nombre`, `correo`, `creadoEn`. Proxy `/api` → `localhost:3001` en Vite. El servidor entra en `tsc -b` (tipos) y en ESLint con globales de Node.
- La `FIREBASE_PRIVATE_KEY` de `.env.local` está sin cabeceras PEM y con `\n` escapados: el servidor reconstruye el PEM (no se modificó `.env.local`).
- Dependencias nuevas (server): `express`, `firebase-admin`, `twilio` (HU-005), `@types/express` (dev).
- Archivos: server/package.json, server/tsconfig.json, server/src/{index,entorno,firebase,autenticacion,validacion}.ts, server/src/rutas/usuario.ts, tsconfig.json, eslint.config.js, vite.config.ts.
- Verificación: lint ✔ / build ✔ / prueba con curl: sin token → 401, token inválido → 401, token válido + nombre vacío → 400, válido → 204 y documento escrito en Firestore.
- Pendiente: —

### 2026-11-05 — Tarea 3: HU-001 registro, inicio y cierre de sesión (frontend)
- Reglas: RN-AUT-01 a RN-AUT-11; M01, M02; DISENO §6.2–§6.4, §7.1, §7.2, §10.
- Qué se hizo: Firebase Authentication (correo y contraseña) en el navegador; cliente `pedir()` que envía `Authorization: Bearer <token>` en cada solicitud; contexto de sesión; pantallas "Iniciar sesión" y "Crear una cuenta" con validación en el envío y errores bajo cada campo; el nombre se guarda en el perfil de Firebase Auth (displayName) y en `usuarios/{uid}`; rutas protegidas y públicas; pie de la barra lateral con nombre, correo y "Cerrar sesión".
- Dependencia nueva: `firebase` (SDK web; solo Authentication).
- Archivos: src/{firebase,api}.ts, src/sesion/{contexto.ts,ProveedorSesion.tsx}, src/componentes/{Campo,Boton,AuthLayout,AppLayout}.tsx, src/paginas/{IniciarSesion,CrearCuenta}.tsx, src/utilidades/validacion.ts, src/App.tsx.
- Verificación: lint ✔ / build ✔ / prueba automatizada en Chrome (headless) contra Firebase real, 12/12: redirección sin sesión, errores de campos vacíos, correo inválido, contraseña < 8, registro → Inicio con nombre y correo, cerrar sesión + "atrás", credenciales incorrectas (mismo mensaje para correo inexistente), correo ya registrado, inicio correcto, sin desplazamiento horizontal a 390 px.
- Datos de prueba creados en Firebase: cuentas `prueba.claude.<número>@ejemplo.com` y el uid `prueba-claude` (ficticios; se pueden borrar desde la consola).
- Pendiente: textos sin definir en los documentos (ver "Pendientes y dudas").

### 2026-11-05 — Tarea 4: HU-002 perfil del adulto mayor
- Reglas: RN-ADM-01 a RN-ADM-08, RN-SEG-02; M04; DISENO §6.7, §6.9, §6.13.
- Qué se hizo: `GET` y `POST /api/adultos-mayores` (filtrado por `uidPropietario` del token; validación y normalización E.164 repetidas en el backend; los errores indican el campo). Pantalla "Adultos mayores": lista (tabla en escritorio, tarjetas en teléfono) con teléfono agrupado, formulario "Agregar adulto mayor", aviso "Perfil de <nombre> guardado.", estado vacío. Sin editar ni eliminar (RN-ADM-08). La lista se ordena alfabéticamente por nombre.
- Archivos: server/src/validacion.ts, server/src/rutas/adultosMayores.ts, server/src/index.ts, src/api.ts, src/tipos.ts, src/utilidades/telefono.ts, src/componentes/{Bloques,Cargando}.tsx, src/paginas/AdultosMayores.tsx, src/App.tsx.
- Verificación: lint ✔ / build ✔ / curl: nombre vacío 400, `0990000101` 400 con mensaje RN-ADM-03, número con espacios 201 normalizado, un `uidPropietario` enviado en el cuerpo se ignora, cada usuario solo ve los suyos ✔ / Chrome 9/9: estado vacío, obligatorios, cero inicial, confirmación, formato agrupado, persistencia, sin desplazamiento horizontal a 390 px.
- Pendiente: —

### 2026-11-06 — Tarea 5: HU-003 crear un recordatorio
- Reglas: RN-REC-01 a RN-REC-10, RN-SEG-02; M05; DISENO §6.4, §6.11, §6.12.
- Qué se hizo: `POST /api/recordatorios` (destinatario del propio familiar, fecha/hora de Ecuador → instante UTC con segundos en 0, rechazo de fechas pasadas, mensaje sin espacios vacíos y ≤ 250, estado `programado`). Pantalla "Nuevo recordatorio": selector "Nombre · teléfono" (solo nombre en teléfono), fecha y hora lado a lado, mensaje con zona horaria y contador, vista previa "Así sonará la llamada" en tiempo real (en teléfono, sin metadatos y antes del botón). Al guardar se vuelve a "Mis recordatorios" con un aviso. Sin adultos registrados se muestra el estado vacío con "Agregar adulto mayor". Los errores de cada campo desaparecen al corregirlo (aplicado también a M01, M02 y M04).
- Archivos: server/src/fechas.ts, server/src/rutas/recordatorios.ts, src/utilidades/{fechas,useEsTelefono}.ts, src/componentes/VistaPrevia.tsx, src/paginas/FormularioRecordatorio.tsx, src/tipos.ts.
- Verificación: lint ✔ / build ✔ / curl: fecha pasada, solo espacios, 251 caracteres, adulto ajeno y fecha inexistente → 400; 24-dic 8:00 Ecuador → `13:00Z` ✔ / Chrome (incluido en la prueba de la Tarea 6).
- Nota: los campos de fecha y hora son los nativos del navegador; no muestran el formato largo "miércoles, 14 de octubre de 2026" de DISENO §6.4 (ese formato sí aparece en la vista previa).

### 2026-11-06 — Tarea 6: HU-004 consultar, modificar y eliminar recordatorios
- Reglas: RN-GES-01 a RN-GES-09, RN-UI-06, RN-SEG-03; M05 (modo edición), M06, M07; DISENO §6.5, §6.10.
- Qué se hizo: `GET /api/recordatorios` (solo programados, el más próximo primero), `PUT` y `DELETE /api/recordatorios/:id` dentro de transacción que exige estado `programado` (409 si ya se procesó; 404 si no existe o es ajeno). Pantalla "Mis recordatorios" con filtro "Adulto mayor: Todos", tabla Cuándo · Adulto mayor · Mensaje · Acciones (tarjetas con insignia "Programado" en teléfono), estado vacío; edición en la misma pantalla de M05 ("Editar recordatorio", "Guardar cambios", destinatario bloqueado); diálogo de confirmación nativo (`<dialog>`) con foco inicial en "Conservar recordatorio", Esc/velo cierran y el foco vuelve a "Eliminar".
- Archivos: server/src/rutas/recordatorios.ts, src/componentes/{DialogoConfirmacion,Filtro,Insignia,Boton}.tsx, src/utilidades/estados.ts, src/paginas/MisRecordatorios.tsx, src/App.tsx.
- Verificación: lint ✔ / build ✔ / curl: PUT/DELETE ajenos e inexistentes → 404, PUT con fecha pasada → 400, PUT ignora cambio de destinatario, DELETE → 204 ✔ / Chrome 28/28 (HU-003 + HU-004): obligatorios, fecha pasada, solo espacios, contador, vista previa, máximo 250, confirmación, orden, filtro, edición con validación, diálogo, Esc, foco, eliminación sin recargar y persistente, 390 px sin desplazamiento horizontal.
- El caso 409 (editar uno ya procesado) se verificó solo por lectura de código; se ejercita indirectamente en la Tarea 7.

### 2026-11-06 — Tarea 7: HU-005 llamadas automáticas
- Reglas: RN-LLA-01 a RN-LLA-10; decisiones §12.1 y §12.2.
- Qué se hizo: función programada dentro del servidor, al inicio de cada minuto (y una vez al arrancar); toma los `programado` vencidos, en una transacción los marca `procesado` y crea la `llamada` (copia de mensaje y teléfono) antes de pedir la llamada; Twilio `calls.create` con destino E.164, número de origen, TwiML `<Say language="es-MX">` y callback de estado; rechazo → `failed` con `motivoFallo {codigo, mensaje}`; sin reintentos. Endpoint del callback en la ruta de `TWILIO_STATUS_CALLBACK_URL` (hoy `/`), fuera de `/api`, validado con `X-Twilio-Signature`; cada estado se añade a `historialEstados` con fecha y hora, sin que un estado final se sobrescriba.
- Archivos: server/src/{llamadas,twilio,programador}.ts, server/src/rutas/estadoTwilio.ts, server/src/index.ts.
- Verificación: lint ✔ / build ✔ / prueba con Firestore real y un sustituto de Twilio (sin llamadas reales), 13/13: 3 ejecuciones en paralelo → 1 solicitud por recordatorio, el futuro no se toca, copia de datos, rechazo 21215 → Fallida con motivo, callbacks desordenados/repetidos, sin reintentos / callback: sin firma 403, firma falsa 403, firma válida 204 / TwiML generado revisado.
- **No verificado:** una llamada real con Twilio (requiere un número verificado del responsable) y la recepción de callbacks a través de ngrok.
- Requisitos de operación: ngrok debe reenviar `TWILIO_STATUS_CALLBACK_URL` al puerto 3001; la cuenta de Twilio debe tener habilitado Ecuador en Geo Permissions (RN-LLA-11); con cuenta de prueba solo se llama a números verificados.

### 2026-11-06 — Tarea 8: HU-006 estado e historial de llamadas
- Reglas: RN-HIS-01 a RN-HIS-07; M08; DISENO §2.2, §6.5, §6.6, §6.9.
- Qué se hizo: `GET /api/llamadas` (solo propias, con estado, de la más reciente a la más antigua; no expone el mensaje técnico de Twilio, solo el código). Pantalla "Historial de llamadas": filtros combinables "Adulto mayor" y "Estado" (abreviados en teléfono), tabla con mensaje truncado e insignia con texto y punto, motivo de fallo en lenguaje claro, nota de estados posibles, estado vacío.
- Archivos: server/src/rutas/llamadas.ts, server/src/index.ts, src/paginas/Historial.tsx, src/utilidades/estados.ts, src/tipos.ts.
- Verificación: lint ✔ / build ✔ / Chrome con llamadas ficticias escritas en Firestore: incluido en 18/18 (ver Tarea 9): solo propias, sin las que aún no tienen estado, orden, textos en español, motivo sin código, insignias, filtros y combinación, 390 px.

### 2026-11-06 — Tarea 9: HU-007 panel de inicio e interfaz
- Reglas: RN-UI-01 a RN-UI-07; M03, M09.
- Qué se hizo: "Inicio" con saludo según la hora de Ecuador (antes de 12 h "Buenos días", antes de 19 h "Buenas tardes", después "Buenas noches") y el nombre, botón "+ Nuevo recordatorio", KPI "Llamadas programadas", "Adultos mayores registrados" y "Última llamada" (insignia + "Cuándo · Adulto"), tabla "Próximas llamadas" con insignia "Programado". Ajuste de tablas: la columna Mensaje usa el espacio sobrante y los nombres no se parten.
- Archivos: src/paginas/Inicio.tsx, src/utilidades/fechas.ts, src/index.css, src/App.tsx.
- Verificación: lint ✔ / build ✔ / Chrome 18/18 (HU-006 + HU-007) / sin desplazamiento horizontal a 390 px en todas las pantallas probadas.
- Nota operativa: `npm run dev` del servidor (`--watch`) se quedó reiniciando en bucle en esta máquina; se usa `npm start`.

### 2026-11-06 — Regresión final y limpieza
- Verificación: lint ✔ / build ✔ / batería completa en Chrome desde una cuenta nueva: HU-001 12/12, HU-002 9/9, HU-003+004 28/28, HU-006+007 18/18 (67/67).
- Limpieza: se borraron todos los recordatorios y llamadas de las cuentas de prueba, para que la función programada no intente llamar a números ficticios. Quedan en Firebase (ficticias, se pueden borrar desde la consola): 3 cuentas `prueba.claude.<número>@ejemplo.com`, los usuarios `prueba-claude` / `prueba-claude-2` y sus adultos mayores ficticios.

### 2026-11-06 — Ajuste de HU-005 a la cuenta de prueba de Twilio (RN-LLA-03, RN-LLA-06)
- Prueba real del responsable: la llamada quedó "Fallida", sin SID. Twilio respondió: "Invalid or disallowed parameters provided - trial accounts have limited parameter access". La llamada nunca llegó a marcarse y ngrok no intervino. El 404 al abrir la URL de ngrok en el navegador es normal: la ruta del callback solo acepta POST.
- Cambio: `server/src/twilio.ts` ya no envía `statusCallbackMethod` ni `statusCallbackEvent`.
- Verificación: eslint ✔ y tsc del servidor ✔. Falta repetir la llamada real (requiere el teléfono del responsable).
- Segundo intento real (13:38 UTC): mismo rechazo. La cuenta de prueba de Twilio no admite TwiML propio en llamadas salientes.

### 2026-11-06 — Infobip como proveedor de voz alternativo (HU-005: RN-LLA-03, 06, 07, 09)
- Pedido del responsable: probar Infobip y poder volver a Twilio.
- `server/src/proveedorVoz.ts` elige el proveedor con `PROVEEDOR_VOZ`. Twilio queda intacto; su cliente y su ruta se crean solo si se usan.
- `server/src/infobip.ts`: POST `{INFOBIP_BASE_URL}/tts/3/advanced` con `Authorization: App <clave>`. Envía `from`, `destinations[].to` (sin "+"), `text`, `language: "es-mx"`, `notifyUrl`, `notifyContentType: application/json` y `callbackData` (el id de la llamada). No envía DTMF ni grabación. Si Infobip rechaza la petición (HTTP con error o estado distinto de PENDING), la llamada queda Fallida con código y mensaje.
- `server/src/rutas/estadoInfobip.ts`: recibe el reporte en la ruta de `INFOBIP_NOTIFY_URL`. Traducción: DELIVERED → completed; error con BUSY → busy; NO_ANSWER → no-answer; CANCEL → canceled; cualquier otro → failed con motivo. Infobip solo informa el resultado final, así que no hay "Sonando" ni "En curso".
- RN-LLA-09 con Infobip: no firma sus reportes. La URL de notificación lleva una firma HMAC-SHA256 del id de la llamada, calculada con `INFOBIP_API_KEY`. Si falta o no coincide, responde 403.
- El campo `twilioCallSid` guarda el `messageId` de Infobip, para no cambiar el modelo de datos de REGLAS §7.
- `.env.local`: se añadieron `PROVEEDOR_VOZ=infobip` y `INFOBIP_BASE_URL`, `INFOBIP_API_KEY`, `INFOBIP_FROM` e `INFOBIP_NOTIFY_URL` vacías, para que las complete el responsable.
- Sin dependencias nuevas: se usa `fetch` de Node.
- Verificación: eslint ✔, tsc del servidor ✔. Prueba contra un servidor Infobip falso local, 27/27: cuerpo y cabeceras de la petición, rechazos HTTP y REJECTED, traducción de reportes, firma 403/403/204. No se ejecutó la prueba HU-005 con Firestore: el servidor del responsable estaba encendido y podría llamar a números ficticios. Falta la llamada real con Infobip.

### 2026-11-06 — Vuelta a Twilio con modo de cuenta de prueba (HU-005: RN-LLA-03, RN-LLA-06)
- El responsable descartó Infobip por costo y pidió demostrar con la cuenta de prueba de Twilio que la llamada sale a la hora programada y que llega. El mensaje propio queda simulado.
- `server/src/twilio.ts`: con `TWILIO_CUENTA_PRUEBA=true`, la llamada se pide con `to`, `from`, `statusCallback` y la plantilla fija `voice_text_to_speech` de Twilio, en lugar de `twiml`. El teléfono escucha el texto de la plantilla y no el del recordatorio. La llamada guarda igualmente su copia del mensaje, y en el historial solo llega el estado final. Con `false` u omitida, vuelve al comportamiento completo: `twiml` es-MX y eventos initiated, ringing, answered y completed.
- `.env.local`: `PROVEEDOR_VOZ=twilio` y `TWILIO_CUENTA_PRUEBA=true`. Las variables de Infobip se conservan sin uso.
- Verificación: eslint ✔, tsc del servidor ✔. Falta la llamada real del responsable.

### 2026-12-08 — Sprint 4: capturas, compatibilidad, accesibilidad y despliegue en Vercel
- Reglas: RN-LLA-01, RN-LLA-02 (la función programada también se dispara por HTTP en la nube), RN-SEG-04 (credenciales solo en el servidor / variables de Vercel), RN-UI-03 (sin desplazamiento horizontal).
- Qué se hizo: `server/src/app.ts` arma la app de Express sin arrancarla; `index.ts` (local) la arranca con el temporizador y `vercel.ts` (nube) la exporta. Nueva ruta `GET /tareas/procesar` (`server/src/rutas/programador.ts`), fuera de `/api`, que solo existe si hay `CRON_SECRET` y exige `Authorization: Bearer <CRON_SECRET>` (comparación en tiempo constante). `scripts/construir-vercel.mjs` arma `.vercel/output` (Build Output API v3): estáticos de Vite + función `servidor.func` con el servidor empaquetado por esbuild (CommonJS) y rutas `/api`, `/tareas`, `/estado-llamada` → función; el resto → `index.html`. `scripts/configurar-vercel.ps1` (lo ejecuta el responsable) copia las variables del servidor desde `.env.local`, fija `TWILIO_STATUS_CALLBACK_URL` al dominio de Vercel y genera `CRON_SECRET` (queda en `vercel-cron.local`).
- Dependencia nueva (raíz, desarrollo): `esbuild` ^0.28 (compatible con Vite 8).
- Verificación: lint ✔ / tsc ✔ / servidor local: `/api` sin token 401, `/tareas/procesar` sin secreto o con secreto falso 401, con secreto 200 / paquete de la función probado en un arnés local con Firestore real: mismos resultados / primer despliegue en Vercel: frontend 200 en `/` y rutas internas; la función responde 500 hasta que se carguen las variables.
- Pruebas del Sprint 4 (para el informe): compatibilidad Chrome 158, Edge 158 y Firefox 148, 5 pantallas a 1366 px y 390 px → 30/30 sin desplazamiento horizontal; Lighthouse (vista de teléfono) → 100 en accesibilidad y 100 en buenas prácticas en las 7 pantallas.
- Datos de prueba: cuenta ficticia (credenciales en `CREDENCIALES_PRUEBA.local`, ignorado por git) con 3 adultos mayores ficticios. Los 4 recordatorios y las 5 llamadas ficticias que se usaron para las capturas se borraron al terminar, para que la función programada no llame a números ficticios.
- Nota: `vercel link` añadió `VERCEL_OIDC_TOKEN` al final de `.env.local` y `.env*` al `.gitignore`.

### 2026-12-09 — Verificación del despliegue en la nube
- Qué se hizo: el responsable cargó las variables con `scripts/configurar-vercel.ps1` (corregido: la CLI de Vercel escribe en stderr y PowerShell 5.1 lo tomaba como error con `Stop`; ahora usa `--force --sensitive` y el código de salida) y creó en cron-job.org la tarea de cada minuto. Se volvió a desplegar.
- Verificación en https://recordatorios-de-voz.vercel.app: `/api` sin token 401; inicio de sesión con la cuenta de prueba y lista de adultos mayores ✔; `/estado-llamada` sin firma 403; `/tareas/procesar` sin secreto o con secreto falso 401, con secreto 200. Recordatorio de prueba para las 00:05 (Ecuador) del 2026-12-09 creado desde la app desplegada → procesado en ese minuto por el programador externo; primer estado a los 12.8 s.
- **Twilio rechaza las llamadas con el código 20003 «Your Trial account has expired»** (la cuenta de prueba venció). Se confirmó desde el entorno local con las mismas credenciales (la consulta de la cuenta responde 200 «active/Trial», pero crear llamadas da 401/20003). Las credenciales en Vercel coinciden con las locales (longitud y caracteres extremos), así que no es un problema del despliegue.
- La llamada fallida de esa prueba queda en el historial de la cuenta de prueba (es un registro real del despliegue).

## Decisiones
| Fecha | Decisión | Motivo | Aprobada por |
|---|---|---|---|
| 2026-11-05 | §12.1 — El backend Node + Express vive en la carpeta `server/` de este repositorio; la función programada corre dentro del mismo servidor, cada minuto. | Más simple; no exige plan Blaze de Firebase. | Responsable del proyecto |
| 2026-11-05 | §12.2 — Voz de Twilio: `<Say language="es-MX">`. | Voz estándar más cercana al español de Ecuador. | Responsable del proyecto |
| 2026-11-05 | §12.3 — En la barra inferior del teléfono la sección se llama "Adultos" (mockup M09); en escritorio, "Adultos mayores". | Cabe en 390 px. | Responsable del proyecto |
| 2026-11-05 | DISENO §2.1 vs §10 — `--color-border-input` pasa de `#8DA2B2` a `#7A8FA0`. | Cumplir 3:1 (WCAG 1.4.11). | Responsable del proyecto |
| 2026-11-06 | La solicitud de llamada a Twilio ya no envía `statusCallbackMethod` ni `statusCallbackEvent`; solo `statusCallback` (POST por defecto). El historial solo recibe el estado final (sin "Sonando" ni "En curso"). | La cuenta de prueba de Twilio rechazó la primera llamada real: "Invalid or disallowed parameters provided - trial accounts have limited parameter access". | Responsable del proyecto |
| 2026-11-06 | Mientras la cuenta de Twilio sea de prueba (`TWILIO_CUENTA_PRUEBA=true`), la llamada usa la plantilla fija de Twilio y el mensaje personalizado queda simulado. Incumple temporalmente RN-LLA-03 (leer el texto del recordatorio). | Demostrar hora de llamada y entrega sin pagar la cuenta. | Responsable del proyecto |
| 2026-11-06 | Se añade Infobip como proveedor de voz, elegido con `PROVEEDOR_VOZ`; Twilio se conserva. REGLAS_DE_NEGOCIO (RN-LLA-03, 06, 09; §7) sigue nombrando a Twilio y no se ha modificado. | La cuenta de prueba de Twilio no permite leer mensajes propios. | Responsable del proyecto (pedido directo) |
| 2026-12-08 | En la nube (Vercel), la función programada se dispara desde un programador externo (cron-job.org) que llama cada minuto a `/tareas/procesar` con `CRON_SECRET`; en local se conserva el temporizador. | Una función serverless no mantiene un proceso encendido y los cron jobs del plan gratuito de Vercel no corren cada minuto; Cloud Functions/Cloud Scheduler exigen el plan Blaze. | Responsable del proyecto ("completar todas las fases") |

## Pendientes y dudas
- [X] **Textos redactados sin estar en REGLAS/DISENO (aprobar o corregir).** RN-UI-05 exige mensajes de error, pero estos textos no están definidos literalmente:
  - "Escriba su nombre." · "Escriba su correo electrónico." · "Escriba un correo válido, por ejemplo nombre@correo.com." · "Escriba su contraseña." · "Escriba una contraseña." · "La contraseña debe tener al menos 8 caracteres."
  - "No se pudo conectar con el servidor. Revise su conexión e inténtelo de nuevo." (cualquier fallo de red o del servidor)
  - "Escriba el nombre completo." · "Cargando" (solo para lectores de pantalla, junto al indicador de carga)
  - Recordatorios: "Elija un adulto mayor." (también como opción vacía del selector) · "Elija la fecha." · "Elija la hora." · "Elija una fecha y una hora válidas." · "Esa fecha y hora ya pasaron. Elija un momento futuro." · "Escriba el mensaje que escuchará el adulto mayor." · "El mensaje puede tener como máximo 250 caracteres." · "Recordatorio para <nombre> guardado." (RN-REC-10 pide un mensaje sin fijar el texto) · "Cambios guardados." · "Este recordatorio ya se realizó o fue eliminado, y no se puede cambiar." · "No se encontró el recordatorio." · "No hay recordatorios para este adulto mayor." (filtro sin resultados)
  - Historial e inicio: "No hay llamadas con estos filtros." · "Aún no se ha realizado ninguna llamada" (reutilizado en la tarjeta "Última llamada") · motivos de fallo: "El número de teléfono no es válido" · "El número no está verificado en la cuenta de prueba" · "No se pudo realizar la llamada" (el de geo-permisos sí viene de RN-HIS-07)
- [X] **Franjas del saludo** (Buenos días / tardes / noches): no están definidas; se usan 0–11 h, 12–18 h y 19–23 h. Confirmar.
- [X] **"Próximas llamadas" en Inicio** muestra todos los recordatorios programados (no hay límite definido). Confirmar.
- [ ] **Probar una llamada real** con un número verificado del responsable y ngrok activo (HU-005 no se ha probado contra Twilio real). 2026-11-06: el primer intento quedó "Fallida" porque la cuenta de prueba rechaza parámetros; se quitaron `statusCallbackMethod` y `statusCallbackEvent`. Repetir la prueba. Si Twilio también rechaza `twiml`, habrá que servir las instrucciones desde una URL. 2026-11-06 (13:38 UTC): el segundo intento falló con el mismo mensaje. Según la guía de Twilio, una cuenta de prueba solo admite en llamadas salientes `to`, una de sus 4 plantillas fijas y `statusCallback`. No permite TwiML propio ni URL propia, así que no se puede leer el mensaje del recordatorio (RN-LLA-03) sin pasar la cuenta a pago. Decisión pendiente del responsable.
- [X] **RN-REC-10 vs M06:** la regla dice que el recordatorio aparece "con estado Programado", pero la tabla de M06 no tiene columna Estado. Se muestra la insignia en Inicio (M03) y en las tarjetas de teléfono. Confirmar.
- [X] **Orden de la lista de adultos mayores:** no está definido; se ordena alfabéticamente por nombre. Confirmar.
- [X] **"Cerrar sesión" en teléfono:** M09 no muestra dónde va. Se colocó al final de cada pantalla (nombre, correo y enlace), oculto en escritorio. Confirmar.
