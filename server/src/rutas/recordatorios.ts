import { Router } from 'express'
import { FieldValue, Timestamp, type DocumentSnapshot } from 'firebase-admin/firestore'
import { uidDe } from '../autenticacion.ts'
import { instanteEcuador } from '../fechas.ts'
import { COLECCIONES, db } from '../firebase.ts'
import { textoDe } from '../validacion.ts'

export const rutasRecordatorios = Router()

const LONGITUD_MAXIMA_MENSAJE = 250

interface ErrorCampo {
  error: string
  campo: string
}

// RN-REC-03 a RN-REC-09 (también usadas por la edición, RN-GES-03).
function validarFechaYMensaje(cuerpo: unknown): ErrorCampo | { instante: Date; mensaje: string } {
  const fecha = textoDe(cuerpo, 'fecha')
  const hora = textoDe(cuerpo, 'hora')
  const mensaje = textoDe(cuerpo, 'mensaje').trim()
  if (!fecha) return { error: 'Elija la fecha.', campo: 'fecha' }
  if (!hora) return { error: 'Elija la hora.', campo: 'hora' }
  const instante = instanteEcuador(fecha, hora)
  if (!instante) return { error: 'Elija una fecha y una hora válidas.', campo: 'fecha' }
  if (instante.getTime() <= Date.now()) {
    return { error: 'Esa fecha y hora ya pasaron. Elija un momento futuro.', campo: 'fecha' }
  }
  if (!mensaje) return { error: 'Escriba el mensaje que escuchará el adulto mayor.', campo: 'mensaje' }
  if (mensaje.length > LONGITUD_MAXIMA_MENSAJE) {
    return { error: 'El mensaje puede tener como máximo 250 caracteres.', campo: 'mensaje' }
  }
  return { instante, mensaje }
}

export function recordatorioJson(documento: DocumentSnapshot) {
  return {
    id: documento.id,
    adultoMayorId: String(documento.get('adultoMayorId')),
    mensaje: String(documento.get('mensaje')),
    fechaHoraProgramada: (documento.get('fechaHoraProgramada') as Timestamp).toDate().toISOString(),
    estado: String(documento.get('estado')),
  }
}

// HU-003
rutasRecordatorios.post('/recordatorios', async (req, res) => {
  const uid = uidDe(res)
  // RN-REC-01 / RN-REC-02: el destinatario debe ser un adulto mayor del propio familiar.
  const adultoMayorId = textoDe(req.body, 'adultoMayorId')
  const adulto = adultoMayorId ? await db.collection(COLECCIONES.adultosMayores).doc(adultoMayorId).get() : null
  if (!adulto?.exists || adulto.get('uidPropietario') !== uid) {
    res.status(400).json({ error: 'Elija un adulto mayor.', campo: 'adultoMayorId' })
    return
  }
  const validado = validarFechaYMensaje(req.body)
  if ('error' in validado) {
    res.status(400).json(validado)
    return
  }
  const referencia = await db.collection(COLECCIONES.recordatorios).add({
    uidPropietario: uid,
    adultoMayorId,
    mensaje: validado.mensaje,
    fechaHoraProgramada: Timestamp.fromDate(validado.instante),
    estado: 'programado',
    procesadoEn: null,
    creadoEn: FieldValue.serverTimestamp(),
    actualizadoEn: FieldValue.serverTimestamp(),
  })
  // RN-REC-10
  res.status(201).json(recordatorioJson(await referencia.get()))
})

// HU-004 · RN-GES-01 / RN-GES-08: solo pendientes, el más próximo primero.
rutasRecordatorios.get('/recordatorios', async (_req, res) => {
  const consulta = await db.collection(COLECCIONES.recordatorios).where('uidPropietario', '==', uidDe(res)).get()
  const lista = consulta.docs
    .filter((documento) => documento.get('estado') === 'programado')
    .map(recordatorioJson)
    .sort((a, b) => a.fechaHoraProgramada.localeCompare(b.fechaHoraProgramada))
  res.json(lista)
})

const NO_ENCONTRADO = { error: 'No se encontró el recordatorio.' }
const YA_PROCESADO = { error: 'Este recordatorio ya se realizó o fue eliminado, y no se puede cambiar.' }

// RN-GES-03 / RN-GES-04 / RN-GES-09: cambia fecha, hora y texto; nunca el destinatario.
rutasRecordatorios.put('/recordatorios/:id', async (req, res) => {
  const uid = uidDe(res)
  const validado = validarFechaYMensaje(req.body)
  if ('error' in validado) {
    res.status(400).json(validado)
    return
  }
  const referencia = db.collection(COLECCIONES.recordatorios).doc(req.params.id)
  const resultado = await db.runTransaction(async (transaccion) => {
    const actual = await transaccion.get(referencia)
    // RN-SEG-03: uno ajeno responde igual que si no existiera.
    if (!actual.exists || actual.get('uidPropietario') !== uid) return 404
    if (actual.get('estado') !== 'programado') return 409
    transaccion.update(referencia, {
      mensaje: validado.mensaje,
      fechaHoraProgramada: Timestamp.fromDate(validado.instante),
      actualizadoEn: FieldValue.serverTimestamp(),
    })
    return 200
  })
  if (resultado === 404) {
    res.status(404).json(NO_ENCONTRADO)
    return
  }
  if (resultado === 409) {
    res.status(409).json(YA_PROCESADO)
    return
  }
  res.json(recordatorioJson(await referencia.get()))
})

// RN-GES-04 / RN-GES-05: al eliminarlo, la llamada ya no se realiza.
rutasRecordatorios.delete('/recordatorios/:id', async (req, res) => {
  const uid = uidDe(res)
  const referencia = db.collection(COLECCIONES.recordatorios).doc(req.params.id)
  const resultado = await db.runTransaction(async (transaccion) => {
    const actual = await transaccion.get(referencia)
    if (!actual.exists || actual.get('uidPropietario') !== uid) return 404
    if (actual.get('estado') !== 'programado') return 409
    transaccion.delete(referencia)
    return 204
  })
  if (resultado === 404) {
    res.status(404).json(NO_ENCONTRADO)
    return
  }
  if (resultado === 409) {
    res.status(409).json(YA_PROCESADO)
    return
  }
  res.status(204).end()
})
