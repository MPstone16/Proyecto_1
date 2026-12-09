import { Bell, Clock, House, Users, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

// RN-UI-01: cuatro secciones. Decisión §12.3: "Adultos" en la barra del teléfono.
const SECCIONES: ReadonlyArray<{ ruta: string; etiqueta: string; corta: string; Icono: LucideIcon }> = [
  { ruta: '/', etiqueta: 'Inicio', corta: 'Inicio', Icono: House },
  { ruta: '/adultos-mayores', etiqueta: 'Adultos mayores', corta: 'Adultos', Icono: Users },
  { ruta: '/recordatorios', etiqueta: 'Recordatorios', corta: 'Recordatorios', Icono: Bell },
  { ruta: '/historial', etiqueta: 'Historial', corta: 'Historial', Icono: Clock },
]

export function Menu() {
  return (
    <ul className="menu">
      {SECCIONES.map(({ ruta, etiqueta, corta, Icono }) => (
        <li key={ruta}>
          <NavLink to={ruta} end={ruta === '/'} className="menu__item">
            <Icono aria-hidden="true" />
            <span className="menu__largo">{etiqueta}</span>
            <span className="menu__corto">{corta}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  )
}
