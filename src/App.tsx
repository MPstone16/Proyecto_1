import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './componentes/AppLayout'
import { AdultosMayores } from './paginas/AdultosMayores'
import { CrearCuenta } from './paginas/CrearCuenta'
import { FormularioRecordatorio } from './paginas/FormularioRecordatorio'
import { Historial } from './paginas/Historial'
import { Inicio } from './paginas/Inicio'
import { MisRecordatorios } from './paginas/MisRecordatorios'
import { IniciarSesion } from './paginas/IniciarSesion'
import { useSesion } from './sesion/contexto'
import { ProveedorSesion } from './sesion/ProveedorSesion'

// RN-AUT-08: las pantallas internas exigen sesión iniciada.
function RutaProtegida({ children }: { children: ReactNode }) {
  const { usuario, cargando } = useSesion()
  if (cargando) return null
  if (!usuario) return <Navigate to="/iniciar-sesion" replace />
  return children
}

// Con sesión iniciada, las pantallas de acceso llevan al panel de inicio (RN-AUT-11).
function RutaPublica({ children }: { children: ReactNode }) {
  const { usuario, cargando, registrando } = useSesion()
  if (cargando) return null
  if (usuario && !registrando) return <Navigate to="/" replace />
  return children
}

function App() {
  return (
    <ProveedorSesion>
      <BrowserRouter>
        <Routes>
          <Route path="iniciar-sesion" element={<RutaPublica><IniciarSesion /></RutaPublica>} />
          <Route path="crear-cuenta" element={<RutaPublica><CrearCuenta /></RutaPublica>} />
          <Route element={<RutaProtegida><AppLayout /></RutaProtegida>}>
            <Route index element={<Inicio />} />
            <Route path="adultos-mayores" element={<AdultosMayores />} />
            <Route path="recordatorios" element={<MisRecordatorios />} />
            <Route path="recordatorios/nuevo" element={<FormularioRecordatorio />} />
            <Route path="recordatorios/:id/editar" element={<FormularioRecordatorio />} />
            <Route path="historial" element={<Historial />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ProveedorSesion>
  )
}

export default App
