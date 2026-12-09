import express, { Router } from 'express'
import { variable } from '../entorno.ts'
import { esEstadoLlamada, registrarEstado } from '../llamadas.ts'
import { firmaValida, urlCallback } from '../twilio.ts'

// RN-LLA-06 / RN-LLA-09: callback de estado de Twilio. No usa el token de Firebase.
export function crearRutaEstadoTwilio(): Router {
  const ruta = Router()
  ruta.post(new URL(variable('TWILIO_STATUS_CALLBACK_URL')).pathname, express.urlencoded({ extended: false }), async (req, res) => {
    const llamadaId = typeof req.query.llamadaId === 'string' ? req.query.llamadaId : ''
    const parametros: Record<string, string> = {}
    for (const [clave, valor] of Object.entries(req.body ?? {})) {
      if (typeof valor === 'string') parametros[clave] = valor
    }
    if (!llamadaId || !firmaValida(req.header('X-Twilio-Signature') ?? '', urlCallback(llamadaId), parametros)) {
      res.status(403).end()
      return
    }
    if (esEstadoLlamada(parametros.CallStatus)) {
      await registrarEstado(llamadaId, parametros.CallStatus)
    }
    res.status(204).end()
  })
  return ruta
}
