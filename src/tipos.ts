import type { EstadoLlamada } from './utilidades/estados'

// Modelo de datos de REGLAS_DE_NEGOCIO.md §7 tal como lo devuelve el backend.

export interface AdultoMayor {
  id: string
  nombreCompleto: string
  telefonoE164: string
}

export interface Recordatorio {
  id: string
  adultoMayorId: string
  mensaje: string
  fechaHoraProgramada: string
  estado: 'programado' | 'procesado'
}

export interface Llamada {
  id: string
  adultoMayorId: string
  mensaje: string
  estado: EstadoLlamada
  fechaHora: string
  motivoFallo: { codigo: string } | null
}
