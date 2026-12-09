import express from 'express'
import { verificarToken } from './autenticacion.ts'
import { rutaEstado } from './proveedorVoz.ts'
import { rutasAdultosMayores } from './rutas/adultosMayores.ts'
import { rutasLlamadas } from './rutas/llamadas.ts'
import { rutasProgramador } from './rutas/programador.ts'
import { rutasRecordatorios } from './rutas/recordatorios.ts'
import { rutasUsuario } from './rutas/usuario.ts'

// Aplicación Express sin arrancar: la usan el servidor local (index.ts) y la función de la nube (vercel.ts).
export function crearApp(): express.Express {
  const app = express()

  // Disparo de la función programada desde un programador externo (despliegue en la nube).
  // Va antes del middleware de /api porque no usa el token de Firebase, sino CRON_SECRET.
  app.use(rutasProgramador)

  // RN-SEG-01: todas las rutas /api exigen token.
  app.use('/api', express.json(), verificarToken)
  app.use('/api', rutasUsuario)
  app.use('/api', rutasAdultosMayores)
  app.use('/api', rutasRecordatorios)
  app.use('/api', rutasLlamadas)

  // RN-LLA-09: el aviso de estado del proveedor de voz queda fuera de /api y se valida con su firma.
  app.use(rutaEstado())

  return app
}
