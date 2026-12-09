import type { ReactNode } from 'react'
import { Logo } from './Logo'
import { OndaVoz } from './OndaVoz'

interface Props {
  display: string
  lead: string
  onda?: boolean
  children: ReactNode
}

// DISENO §7.1 (escritorio 50/50) y §7.2 (teléfono: franja con el logotipo)
export function AuthLayout({ display, lead, onda = false, children }: Props) {
  return (
    <div className="auth">
      <div className="auth__panel">
        <Logo oscuro />
        <div className="auth__mensaje">
          <p className="auth__display">{display}</p>
          <p className="auth__lead">{lead}</p>
          {onda ? <OndaVoz /> : null}
        </div>
        <p className="auth__pie">Para familiares y cuidadores</p>
      </div>
      <main className="auth__zona">{children}</main>
    </div>
  )
}
