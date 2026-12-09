import express from 'express'
import { verificarToken } from './autenticacion.ts'
import { iniciarProgramador } from './programador.ts'
import { rutasAdultosMayores } from './rutas/adultosMayores.ts'
import { nombreProveedor, rutaEstado } from './proveedorVoz.ts'
import { rutasLlamadas } from './rutas/llamadas.ts'
import { rutasRecordatorios } from './rutas/recordatorios.ts'
import { rutasUsuario } from './rutas/usuario.ts'

const PUERTO = 3001

const app = express()

// RN-SEG-01: todas las rutas /api exigen token.
app.use('/api', express.json(), verificarToken)
app.use('/api', rutasUsuario)
app.use('/api', rutasAdultosMayores)
app.use('/api', rutasRecordatorios)
app.use('/api', rutasLlamadas)

// RN-LLA-09: el aviso de estado del proveedor de voz queda fuera de /api y se valida con su firma.
app.use(rutaEstado())

app.listen(PUERTO, () => {
  console.log(`Servidor de Recordatorios de voz en http://localhost:${PUERTO} (proveedor de voz: ${nombreProveedor()})`)
  // RN-LLA-01 / RN-LLA-02
  iniciarProgramador()
})
