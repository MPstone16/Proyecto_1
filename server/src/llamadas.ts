import { Timestamp } from 'firebase-admin/firestore'
import { COLECCIONES, db } from './firebase.ts'

// REGLAS_DE_NEGOCIO §6.2
export const ESTADOS_LLAMADA = ['queued', 'ringing', 'in-progress', 'completed', 'busy', 'no-answer', 'failed', 'canceled'] as const
export type EstadoLlamada = (typeof ESTADOS_LLAMADA)[number]

export function esEstadoLlamada(valor: unknown): valor is EstadoLlamada {
  return typeof valor === 'string' && (ESTADOS_LLAMADA as ReadonlyArray<string>).includes(valor)
}

// RN-LLA-10: los intermedios avanzan en orden; un estado final (3) no se sobrescribe.
const ORDEN: Record<EstadoLlamada, number> = {
  queued: 0,
  ringing: 1,
  'in-progress': 2,
  completed: 3,
  busy: 3,
  'no-answer': 3,
  failed: 3,
  canceled: 3,
}

export interface MotivoFallo {
  codigo: string
  mensaje: string
}

export interface SolicitudLlamada {
  telefonoDestino: string
  mensaje: string
  llamadaId: string
}

// Pide la llamada al proveedor de voz. Devuelve su identificador y el estado inicial;
// si el proveedor la rechaza, lanza un error con `code` y `message` (RN-LLA-07).
export type SolicitarLlamada = (solicitud: SolicitudLlamada) => Promise<{ sid: string; estado: string }>

// RN-LLA-06: cada cambio se guarda con su fecha y hora; el estado visible es el último válido.
export async function registrarEstado(
  llamadaId: string,
  estado: EstadoLlamada,
  extra: { twilioCallSid?: string; motivoFallo?: MotivoFallo } = {},
): Promise<void> {
  const referencia = db.collection(COLECCIONES.llamadas).doc(llamadaId)
  await db.runTransaction(async (transaccion) => {
    const actual = await transaccion.get(referencia)
    if (!actual.exists) return
    const estadoActual: unknown = actual.get('estado')
    const historial: unknown = actual.get('historialEstados')
    const avanza = !esEstadoLlamada(estadoActual) || ORDEN[estado] > ORDEN[estadoActual]
    transaccion.update(referencia, {
      historialEstados: [...(Array.isArray(historial) ? historial : []), { estado, fechaHora: Timestamp.now() }],
      ...(avanza ? { estado } : {}),
      ...extra,
    })
  })
}
