import express, { Router } from 'express'
import { variable } from '../entorno.ts'
import { estadoDeReporte, firmaInfobipValida, type ReporteInfobip } from '../infobip.ts'
import { registrarEstado } from '../llamadas.ts'

// RN-LLA-06 / RN-LLA-09: reporte de entrega de Infobip. No usa el token de Firebase;
// se valida con la firma HMAC que viaja en la URL de notificación.
export function crearRutaEstadoInfobip(): Router {
  const ruta = Router()
  ruta.post(new URL(variable('INFOBIP_NOTIFY_URL')).pathname, express.json(), async (req, res) => {
    const llamadaId = typeof req.query.llamadaId === 'string' ? req.query.llamadaId : ''
    const firma = typeof req.query.firma === 'string' ? req.query.firma : ''
    if (!llamadaId || !firmaInfobipValida(llamadaId, firma)) {
      res.status(403).end()
      return
    }
    const cuerpo: unknown = req.body
    const resultados =
      typeof cuerpo === 'object' && cuerpo !== null && 'results' in cuerpo && Array.isArray(cuerpo.results)
        ? (cuerpo.results as ReporteInfobip[])
        : []
    for (const reporte of resultados) {
      const resultado = estadoDeReporte(reporte)
      if (resultado) {
        await registrarEstado(llamadaId, resultado.estado, resultado.motivoFallo ? { motivoFallo: resultado.motivoFallo } : {})
      }
    }
    res.status(204).end()
  })
  return ruta
}
