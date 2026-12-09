# Normas de programación — Recordatorios de voz

> Normas obligatorias para cualquier persona o asistente que escriba código en este proyecto.
> Se aplican desde la primera línea de código hasta el cierre del proyecto.

---

## 1. Documentos de referencia

| Documento | Define | Prioridad |
|---|---|---|
| [`REGLAS_DE_NEGOCIO.md`](./REGLAS_DE_NEGOCIO.md) | **Qué** hace el sistema y bajo qué condiciones | 1 — manda sobre todo lo demás |
| [`DISENO.md`](./DISENO.md) | **Cómo se ve** y cómo se interactúa con la interfaz | 2 — manda en lo visual |
| `MEMORY.md` (raíz del proyecto) | **Qué se ha hecho**, qué falta y qué se decidió | Registro del progreso |
| Este documento | **Cómo** se trabaja | Obligatorio |

Si dos documentos se contradicen, **no se elige uno por cuenta propia**: se detiene el trabajo en ese punto y se consulta al responsable del proyecto. La decisión se anota en `MEMORY.md`.

---

## 2. Alcance: solo lo que dicen las reglas de negocio

1. **Solo se implementa lo que está en `REGLAS_DE_NEGOCIO.md`.** Cada funcionalidad debe poder señalarse con al menos un identificador de regla (`RN-…`).
2. **No se escribe nada extra:** ni pantallas, ni campos, ni botones, ni endpoints, ni validaciones, ni mensajes, ni opciones de configuración que no estén en las reglas o en el diseño.
3. **No se implementa nada de la sección §9 "Fuera de alcance"**, aunque parezca sencillo o útil: recuperación de contraseña, recordatorios recurrentes, reintentos, editar o eliminar adultos mayores, pantallas para el adulto mayor, SMS, etc.
4. **Los puntos de la sección §12 "Puntos pendientes de decisión" no se resuelven por cuenta propia.** Se pregunta y la respuesta queda en `MEMORY.md`.
5. Las reglas marcadas como **"Derivada"** forman parte del alcance, igual que las que vienen de una HU.
6. Los textos visibles (títulos, etiquetas, errores, confirmaciones) se copian **literalmente** de `REGLAS_DE_NEGOCIO.md` y `DISENO.md`. No se reformulan.
7. Si algo necesario para cumplir una regla no está definido, se pregunta antes de inventarlo.
8. Los documentos de reglas y diseño **solo se modifican con aprobación** del responsable del proyecto. Todo cambio aprobado se registra en `MEMORY.md`.

### Ejemplos de "algo extra" que no se debe hacer

- Añadir un campo "Apellido" o "Fecha de nacimiento" al adulto mayor.
- Añadir un botón "Llamar ahora" o "Probar llamada".
- Añadir modo oscuro, idiomas o temas personalizables.
- Añadir paginación, exportar a PDF/Excel o gráficos que no aparecen en el diseño.
- Crear endpoints "por si acaso" o utilidades genéricas que ninguna regla usa.
- Refactorizar o "mejorar" código que no está relacionado con la tarea en curso.

---

## 3. Registro del progreso en `MEMORY.md`

`MEMORY.md` vive en la **raíz del proyecto** y es la memoria de trabajo compartida. Se crea al empezar la primera tarea de programación.

### 3.1 Cuándo se usa

| Momento | Acción |
|---|---|
| Al **empezar** cualquier sesión de trabajo | Leer `MEMORY.md` completo antes de tocar código. |
| Al **terminar** cada tarea | Registrar qué se hizo, qué reglas cubre y cómo se verificó. |
| Al **tomar una decisión** | Anotarla con fecha, motivo y quién la aprobó. |
| Al **encontrar un bloqueo o duda** | Anotarlo en "Pendientes" antes de continuar con otra cosa. |
| Al **cerrar** la sesión | Dejar claro cuál es el siguiente paso. |

Nunca se termina una sesión con trabajo hecho que no esté registrado.

### 3.2 Estructura obligatoria

```markdown
# MEMORY — Recordatorios de voz

## Estado actual
- Sprint en curso: Sprint N
- Última actualización: AAAA-MM-DD
- Siguiente paso: <una frase concreta>

## Avance por historia de usuario
| HU | Reglas cubiertas | Reglas pendientes | Estado |
|---|---|---|---|
| HU-001 | RN-AUT-01, RN-AUT-02 | RN-AUT-03 … | En progreso |

## Registro de trabajo
### AAAA-MM-DD — <título corto de la tarea>
- Reglas: RN-…
- Qué se hizo: …
- Archivos: …
- Verificación: lint ✔ / build ✔ / prueba manual: …
- Pendiente: …

## Decisiones
| Fecha | Decisión | Motivo | Aprobada por |
|---|---|---|---|

## Pendientes y dudas
- [ ] …
```

### 3.3 Normas del registro

- Fechas absolutas (`2026-11-05`), nunca "ayer" o "la semana pasada".
- Entradas breves y concretas; sin copiar código.
- Lo terminado se marca como terminado; lo que no funciona se dice tal cual, sin maquillarlo.
- No se borran entradas antiguas del registro de trabajo; se corrigen añadiendo una nueva.

---

## 4. Flujo de trabajo por tarea

1. **Leer** `MEMORY.md`.
2. **Identificar** las reglas (`RN-…`) y las pantallas (`M0X`) que cubre la tarea. Si no hay ninguna regla que la respalde, la tarea no se hace.
3. **Implementar** solo lo necesario para cumplir esas reglas.
4. **Verificar** (§9).
5. **Registrar** en `MEMORY.md`.

Una tarea a la vez. No se empieza otra hasta que la anterior esté verificada y registrada.

---

## 5. Tecnologías y configuración existente

- Se respeta la configuración actual del proyecto: **React 19 + TypeScript + Vite + ESLint**, con el `tsconfig` y el `eslint.config.js` existentes.
- **No se relajan** las opciones de TypeScript ni las reglas de ESLint para que el código compile (`noUnusedLocals`, `noUnusedParameters`, etc.).
- Tecnologías externas del proyecto: **Firebase** (Authentication, Cloud Firestore, Admin SDK) y **Twilio** (Programmable Voice). No se sustituyen por otras.
- **No se añaden dependencias** sin una regla o elemento de diseño que las justifique. Cada dependencia nueva se registra en `MEMORY.md` con su motivo.
- Prohibido `any`, `@ts-ignore` y `eslint-disable` salvo caso justificado y registrado en `MEMORY.md`.

---

## 6. Credenciales y variables de entorno

- Todas las credenciales se leen de `.env.local`. **Nunca** se escriben en el código, en los documentos ni en `MEMORY.md`.
- `.env.local` **no se sube** al repositorio (ya lo excluye el `.gitignore`).
- Solo la configuración pública de Firebase usa el prefijo `VITE_`. Las credenciales de Twilio y de Firebase Admin se usan **solo en el backend** y nunca llevan `VITE_`.
- Si hace falta una variable nueva, se añade su **nombre** a `.env.local` y se registra en `MEMORY.md`.

---

## 7. Coherencia con las reglas de negocio

- Los nombres de entidades y campos siguen el modelo de datos de `REGLAS_DE_NEGOCIO.md` §7 (`adultoMayor`, `recordatorio`, `llamada`, `uidPropietario`, `fechaHoraProgramada`, …).
- Los estados usan exactamente los valores de §6 (`programado` / `procesado`; estados de Twilio y su texto en español).
- Las validaciones del frontend **se repiten en el backend** cuando la regla lo indica (p. ej. RN-REC-03).
- El backend obtiene siempre el propietario desde el token (RN-SEG-02).
- Fechas y horas: zona `America/Guayaquil`, precisión de minuto, almacenamiento como instante absoluto (RN-REC-07 a RN-REC-09).

---

## 8. Coherencia con el diseño

- Colores, tipografía, espaciado y radios se toman **solo** de los tokens de `DISENO.md` §2–§5. No se escriben colores ni medidas sueltas fuera de los tokens.
- Los componentes siguen las especificaciones de `DISENO.md` §6; las pantallas, las de §8.
- Lo que no tiene mockup se resuelve con lo que propone `DISENO.md` (p. ej. estados vacíos) y, si no lo propone, se pregunta.
- Se cumplen los requisitos de accesibilidad de `DISENO.md` §10.

---

## 9. Verificación antes de dar una tarea por terminada

- `npm run lint` sin errores.
- `npm run build` sin errores.
- Prueba manual de la funcionalidad contra los criterios de las reglas que cubre (incluidos los casos de error).
- Revisión de que no se añadió nada fuera de alcance.
- Resultado anotado en `MEMORY.md`. Si algo no se pudo verificar, se dice explícitamente.

---

## 10. Control de versiones

- Un cambio = una tarea. El mensaje de commit indica la HU y las reglas: `HU-003: validación de fecha pasada (RN-REC-03)`.
- No se suben credenciales, archivos generados (`dist`, `node_modules`) ni datos personales reales.
- Los datos de prueba son ficticios, como en los mockups.
