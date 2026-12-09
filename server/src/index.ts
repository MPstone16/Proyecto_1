import { crearApp } from './app.ts'
import { iniciarProgramador } from './programador.ts'
import { nombreProveedor } from './proveedorVoz.ts'

const PUERTO = 3001

// Servidor local: la API y la función programada corren en el mismo proceso.
crearApp().listen(PUERTO, () => {
  console.log(`Servidor de Recordatorios de voz en http://localhost:${PUERTO} (proveedor de voz: ${nombreProveedor()})`)
  // RN-LLA-01 / RN-LLA-02
  iniciarProgramador()
})
