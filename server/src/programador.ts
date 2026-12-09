import { FieldValue, Timestamp, type DocumentReference } from 'firebase-admin/firestore'
import { COLECCIONES, db } from './firebase.ts'
import { esEstadoLlamada, registrarEstado, type SolicitarLlamada } from './llamadas.ts'
import { solicitarLlamada } from './proveedorVoz.ts'

const UN_MINUTO = 60_000

// RN-LLA-04: el recordatorio se marca como procesado (y se crea su llamada) en una transacción
// ANTES de pedir la llamada; si otra ejecución ya lo tomó, no se hace nada.
async function procesarRecordatorio(referencia: DocumentReference, solicitar: SolicitarLlamada): Promise<void> {
  const llamada = db.collection(COLECCIONES.llamadas).doc()
  const datos = await db.runTransaction(async (transaccion) => {
    const recordatorio = await transaccion.get(referencia)
    if (!recordatorio.exists || recordatorio.get('estado') !== 'programado') return null
    const adultoMayorId = String(recordatorio.get('adultoMayorId'))
    const adulto = await transaccion.get(db.collection(COLECCIONES.adultosMayores).doc(adultoMayorId))
    const telefonoDestino = String(adulto.get('telefonoE164') ?? '')
    const mensaje = String(recordatorio.get('mensaje'))
    transaccion.update(referencia, { estado: 'procesado', procesadoEn: FieldValue.serverTimestamp() })
    // La llamada guarda una copia del mensaje y del teléfono usados (§7).
    transaccion.set(llamada, {
      uidPropietario: recordatorio.get('uidPropietario'),
      recordatorioId: referencia.id,
      adultoMayorId,
      telefonoDestino,
      mensaje,
      twilioCallSid: null,
      estado: null,
      historialEstados: [],
      motivoFallo: null,
      creadoEn: FieldValue.serverTimestamp(),
    })
    return { telefonoDestino, mensaje }
  })
  if (!datos) return

  try {
    const respuesta = await solicitar({ ...datos, llamadaId: llamada.id })
    await registrarEstado(llamada.id, esEstadoLlamada(respuesta.estado) ? respuesta.estado : 'queued', {
      twilioCallSid: respuesta.sid,
    })
  } catch (error) {
    // RN-LLA-07: solicitud rechazada → Fallida con código y mensaje. RN-LLA-08: sin reintentos.
    const detalle = typeof error === 'object' && error !== null ? (error as Record<string, unknown>) : {}
    await registrarEstado(llamada.id, 'failed', {
      motivoFallo: { codigo: String(detalle.code ?? ''), mensaje: String(detalle.message ?? '') },
    })
  }
}

// RN-LLA-01: recordatorios cuya hora llegó y que todavía no se han procesado.
export async function procesarPendientes(solicitar: SolicitarLlamada = solicitarLlamada()): Promise<void> {
  const ahora = Timestamp.now().toMillis()
  const programados = await db.collection(COLECCIONES.recordatorios).where('estado', '==', 'programado').get()
  const vencidos = programados.docs.filter((documento) => {
    const fecha: unknown = documento.get('fechaHoraProgramada')
    return fecha instanceof Timestamp && fecha.toMillis() <= ahora
  })
  await Promise.all(vencidos.map((documento) => procesarRecordatorio(documento.ref, solicitar)))
}

// RN-LLA-02: se ejecuta cada minuto, al comienzo de cada minuto.
export function iniciarProgramador(): void {
  const ejecutar = () => {
    procesarPendientes().catch((error: unknown) => console.error('Error en la función programada:', error))
  }
  ejecutar()
  setTimeout(() => {
    ejecutar()
    setInterval(ejecutar, UN_MINUTO)
  }, UN_MINUTO - (Date.now() % UN_MINUTO))
}
