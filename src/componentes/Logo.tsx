import { Phone } from 'lucide-react'

// DISENO §6.1
export function Logo({ oscuro = false }: { oscuro?: boolean }) {
  return (
    <div className={oscuro ? 'logo logo--oscuro' : 'logo'}>
      <span className="logo__marca" aria-hidden="true">
        <Phone />
      </span>
      <span>Recordatorios de voz</span>
    </div>
  )
}
