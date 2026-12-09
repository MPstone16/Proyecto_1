import { timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import { procesarPendientes } from '../programador.ts'

// En la nube no hay un proceso encendido de forma permanente: un programador externo llama a esta ruta
// cada minuto y ella ejecuta la misma función programada que el servidor local (RN-LLA-01, RN-LLA-02).
// Solo existe si CRON_SECRET está definido, y exige ese secreto en la cabecera Authorization.
export const rutasProgramador = Router()

function autorizado(cabecera: string | undefined): boolean {
  const secreto = process.env.CRON_SECRET
  if (!secreto || !cabecera) return false
  const esperado = Buffer.from(`Bearer ${secreto}`)
  const recibido = Buffer.from(cabecera)
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido)
}

rutasProgramador.get('/tareas/procesar', async (req, res) => {
  if (!process.env.CRON_SECRET) {
    res.status(404).end()
    return
  }
  if (!autorizado(req.header('authorization'))) {
    res.status(401).json({ error: 'No autorizado' })
    return
  }
  const inicio = Date.now()
  await procesarPendientes()
  res.json({ ok: true, duracionMs: Date.now() - inicio })
})
