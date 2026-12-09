import type { Router } from 'express'
import { solicitarLlamadaInfobip } from './infobip.ts'
import type { SolicitarLlamada } from './llamadas.ts'
import { crearRutaEstadoInfobip } from './rutas/estadoInfobip.ts'
import { crearRutaEstadoTwilio } from './rutas/estadoTwilio.ts'
import { solicitarLlamadaTwilio } from './twilio.ts'

// Proveedor de llamadas elegido con PROVEEDOR_VOZ en .env.local: "infobip" o "twilio" (por defecto).
export type NombreProveedor = 'twilio' | 'infobip'

export function nombreProveedor(): NombreProveedor {
  const valor = (process.env.PROVEEDOR_VOZ ?? 'twilio').trim().toLowerCase()
  if (valor !== 'twilio' && valor !== 'infobip') {
    throw new Error('PROVEEDOR_VOZ debe ser "twilio" o "infobip" en .env.local')
  }
  return valor
}

export function solicitarLlamada(): SolicitarLlamada {
  return nombreProveedor() === 'infobip' ? solicitarLlamadaInfobip : solicitarLlamadaTwilio
}

export function rutaEstado(): Router {
  return nombreProveedor() === 'infobip' ? crearRutaEstadoInfobip() : crearRutaEstadoTwilio()
}
