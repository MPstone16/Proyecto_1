import type { ReactNode } from 'react'
import { Check, type LucideIcon } from 'lucide-react'

// DISENO §7.3: H1 + Subtítulo a la izquierda y la acción principal a la derecha.
export function EncabezadoPagina({ titulo, subtitulo, accion }: { titulo: string; subtitulo?: string; accion?: ReactNode }) {
  return (
    <div className="pagina-encabezado">
      <div className="pagina-encabezado__textos">
        <h1 className="h1">{titulo}</h1>
        {subtitulo ? <p className="subtitulo">{subtitulo}</p> : null}
      </div>
      {accion}
    </div>
  )
}

// DISENO §6.7: se anuncia de forma no intrusiva.
export function AvisoExito({ texto }: { texto: string }) {
  return (
    <p className="aviso-exito" role="status">
      <Check aria-hidden="true" />
      <span>{texto}</span>
    </p>
  )
}

// DISENO §6.13
export function EstadoVacio({ Icono, titulo, frase, accion }: { Icono: LucideIcon; titulo: string; frase: string; accion?: ReactNode }) {
  return (
    <div className="vacio">
      <Icono className="vacio__icono" aria-hidden="true" />
      <h2 className="h2">{titulo}</h2>
      <p className="subtitulo">{frase}</p>
      {accion}
    </div>
  )
}
