import type { ButtonHTMLAttributes, Ref } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'principal' | 'secundario' | 'peligro'
  ancho?: boolean
  cargando?: boolean
  ref?: Ref<HTMLButtonElement>
}

// DISENO §6.2: el estado "cargando" mantiene el ancho y muestra un indicador.
export function Boton({ variante = 'principal', ancho = false, cargando = false, className, children, disabled, ...resto }: Props) {
  const clases = ['boton', `boton--${variante}`, ancho ? 'boton--ancho' : '', className ?? ''].filter(Boolean).join(' ')
  return (
    <button className={clases} disabled={disabled || cargando} aria-busy={cargando || undefined} {...resto}>
      {cargando ? <span className="boton__indicador" aria-hidden="true" /> : null}
      {children}
    </button>
  )
}
