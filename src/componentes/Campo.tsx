import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

export interface PropsControl {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface Props {
  id: string
  etiqueta: string
  ayuda?: ReactNode
  error?: string
  children: (control: PropsControl) => ReactNode
}

// DISENO §6.4: etiqueta visible; el error reemplaza a la ayuda y se anuncia al aparecer.
export function Campo({ id, etiqueta, ayuda, error, children }: Props) {
  const idAyuda = `${id}-ayuda`
  const idError = `${id}-error`
  const descripcion = error ? idError : ayuda ? idAyuda : undefined
  return (
    <div className="campo">
      <label htmlFor={id} className="campo__etiqueta">
        {etiqueta}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': descripcion })}
      {error ? <MensajeError id={idError} texto={error} /> : null}
      {!error && ayuda ? (
        <p id={idAyuda} className="campo__ayuda">
          {ayuda}
        </p>
      ) : null}
    </div>
  )
}

export function MensajeError({ id, texto, clase = 'campo__error' }: { id?: string; texto: string; clase?: string }) {
  return (
    <p id={id} className={clase} role="alert">
      <TriangleAlert aria-hidden="true" />
      <span>{texto}</span>
    </p>
  )
}
