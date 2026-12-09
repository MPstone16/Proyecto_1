import { Outlet, useNavigate } from 'react-router'
import { useSesion } from '../sesion/contexto'
import { Logo } from './Logo'
import { Menu } from './Menu'

// DISENO §7.3 (escritorio) y §7.4 (teléfono)
export function AppLayout() {
  const { usuario, nombre, cerrarSesion } = useSesion()
  const navegar = useNavigate()

  // RN-AUT-09: vuelve a Iniciar sesión y reemplaza el historial.
  async function salir() {
    await cerrarSesion()
    navegar('/iniciar-sesion', { replace: true })
  }

  const datosSesion = (
    <>
      <span className="fuerte">{nombre}</span>
      <span className="pequeno">{usuario?.email}</span>
      <button type="button" className="enlace" onClick={salir}>
        Cerrar sesión
      </button>
    </>
  )

  return (
    <div className="app">
      <aside className="lateral">
        <Logo />
        <nav aria-label="Menú principal">
          <Menu />
        </nav>
        <div className="lateral__pie">{datosSesion}</div>
      </aside>
      <header className="encabezado-movil">
        <Logo />
      </header>
      <main className="contenido">
        <Outlet />
        <div className="cerrar-movil">{datosSesion}</div>
      </main>
      <nav className="barra-inferior" aria-label="Menú principal">
        <Menu />
      </nav>
    </div>
  )
}
