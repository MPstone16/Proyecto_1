import { useEffect, useRef, type ReactNode } from 'react'
import { Boton } from './Boton'
import { MensajeError } from './Campo'

interface Props {
  abierto: boolean
  titulo: string
  consecuencia: string
  resumen: ReactNode
  textoConservar: string
  textoEliminar: string
  eliminando: boolean
  error: string
  onConservar: () => void
  onEliminar: () => void
}

// DISENO §6.10 / RN-UI-06 / RN-GES-05. <dialog> modal atrapa el foco mientras está abierto.
export function DialogoConfirmacion(props: Props) {
  const { abierto, titulo, consecuencia, resumen, textoConservar, textoEliminar, eliminando, error, onConservar, onEliminar } = props
  const dialogo = useRef<HTMLDialogElement>(null)
  const conservar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const elemento = dialogo.current
    if (!elemento) return
    if (abierto && !elemento.open) {
      elemento.showModal()
      conservar.current?.focus()
    }
    if (!abierto && elemento.open) elemento.close()
  }, [abierto])

  return (
    <dialog
      ref={dialogo}
      className="dialogo"
      aria-labelledby="dialogo-titulo"
      aria-describedby="dialogo-consecuencia"
      onCancel={(evento) => {
        evento.preventDefault()
        onConservar()
      }}
      onClick={(evento) => {
        // Clic en el velo (fuera del contenido) cierra sin eliminar.
        if (evento.target === dialogo.current) onConservar()
      }}
    >
      <div className="dialogo__contenido">
        <h2 id="dialogo-titulo" className="h2">
          {titulo}
        </h2>
        <p id="dialogo-consecuencia" className="subtitulo">
          {consecuencia}
        </p>
        <div className="dialogo__resumen">{resumen}</div>
        {error ? <MensajeError texto={error} clase="aviso-error" /> : null}
        <div className="dialogo__acciones">
          <Boton ref={conservar} type="button" variante="secundario" onClick={onConservar}>
            {textoConservar}
          </Boton>
          <Boton type="button" variante="peligro" cargando={eliminando} onClick={onEliminar}>
            {textoEliminar}
          </Boton>
        </div>
      </div>
    </dialog>
  )
}
