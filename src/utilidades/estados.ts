// REGLAS_DE_NEGOCIO §6.2: estados de Twilio → texto en español (RN-HIS-02).
export const ESTADOS_LLAMADA = ['queued', 'ringing', 'in-progress', 'completed', 'busy', 'no-answer', 'failed', 'canceled'] as const
export type EstadoLlamada = (typeof ESTADOS_LLAMADA)[number]

export const TEXTO_ESTADO: Record<EstadoLlamada, string> = {
  queued: 'En cola',
  ringing: 'Sonando',
  'in-progress': 'En curso',
  completed: 'Completada',
  busy: 'Ocupado',
  'no-answer': 'Sin respuesta',
  failed: 'Fallida',
  canceled: 'Cancelada',
}

// RN-HIS-07: motivo de una llamada fallida en lenguaje claro, nunca el código crudo.
export function motivoLegible(codigo: string): string {
  if (['21215', '21216', '13227'].includes(codigo)) return 'El número no está habilitado para recibir llamadas'
  if (['21211', '21217', '13224', '13223'].includes(codigo)) return 'El número de teléfono no es válido'
  if (codigo === '21219') return 'El número no está verificado en la cuenta de prueba'
  return 'No se pudo realizar la llamada'
}

// DISENO §2.2: color de la insignia por estado.
export const VARIANTE_ESTADO: Record<EstadoLlamada, string> = {
  queued: 'progreso',
  ringing: 'progreso',
  'in-progress': 'progreso',
  completed: 'completada',
  busy: 'espera',
  'no-answer': 'espera',
  failed: 'fallida',
  canceled: 'cancelada',
}
