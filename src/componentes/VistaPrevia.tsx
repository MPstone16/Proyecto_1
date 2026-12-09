import { fechaPrevia } from '../utilidades/fechas'
import { OndaVoz } from './OndaVoz'

interface Props {
  mensaje: string
  destinatario?: string
  instante: Date | null
}

// DISENO §6.11 / RN-REC-06: "Así sonará la llamada", actualizada al escribir.
export function VistaPrevia({ mensaje, destinatario, instante }: Props) {
  const texto = mensaje.trim()
  return (
    <section className="vista-previa" aria-label="Así sonará la llamada">
      <h2 className="vista-previa__titulo">Así sonará la llamada</h2>
      <OndaVoz />
      {texto ? (
        <p className="vista-previa__mensaje">«{texto}»</p>
      ) : (
        <p className="vista-previa__guia">Escriba un mensaje para ver cómo sonará</p>
      )}
      <div className="vista-previa__meta">
        {destinatario ? <span>Llamada a {destinatario}</span> : null}
        {instante ? <span>{fechaPrevia(instante)}</span> : null}
        <span>Voz sintetizada en español</span>
      </div>
    </section>
  )
}
