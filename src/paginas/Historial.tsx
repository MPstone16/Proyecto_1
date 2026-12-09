import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { mensajeDeError, pedir } from '../api'
import { EncabezadoPagina, EstadoVacio } from '../componentes/Bloques'
import { MensajeError } from '../componentes/Campo'
import { Cargando } from '../componentes/Cargando'
import { Filtro } from '../componentes/Filtro'
import { InsigniaLlamada } from '../componentes/Insignia'
import type { AdultoMayor, Llamada } from '../tipos'
import { ESTADOS_LLAMADA, motivoLegible, TEXTO_ESTADO } from '../utilidades/estados'
import { cuandoLegible } from '../utilidades/fechas'

function Estado({ llamada }: { llamada: Llamada }) {
  return (
    <div className="tabla__acciones">
      <InsigniaLlamada estado={llamada.estado} />
      {llamada.estado === 'failed' && llamada.motivoFallo ? (
        <span className="pequeno">{motivoLegible(llamada.motivoFallo.codigo)}</span>
      ) : null}
    </div>
  )
}

// M08 · Historial de llamadas (HU-006)
export function Historial() {
  const [llamadas, setLlamadas] = useState<Llamada[] | null>(null)
  const [adultos, setAdultos] = useState<AdultoMayor[]>([])
  const [errorCarga, setErrorCarga] = useState('')
  const [filtroAdulto, setFiltroAdulto] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('')

  useEffect(() => {
    Promise.all([pedir<Llamada[]>('/llamadas'), pedir<AdultoMayor[]>('/adultos-mayores')])
      .then(([listaLlamadas, listaAdultos]) => {
        setAdultos(listaAdultos)
        setLlamadas(listaLlamadas)
      })
      .catch((error: unknown) => setErrorCarga(mensajeDeError(error)))
  }, [])

  const nombreDe = (id: string) => adultos.find((a) => a.id === id)?.nombreCompleto ?? ''
  // RN-HIS-04: filtros combinables
  const visibles = (llamadas ?? []).filter(
    (l) => (!filtroAdulto || l.adultoMayorId === filtroAdulto) && (!filtroEstado || l.estado === filtroEstado),
  )

  function contenido() {
    if (errorCarga) {
      return (
        <div className="tabla__nota">
          <MensajeError texto={errorCarga} clase="aviso-error" />
        </div>
      )
    }
    if (llamadas === null) return <Cargando />
    // RN-HIS-06
    if (llamadas.length === 0) {
      return <EstadoVacio Icono={Clock} titulo="Aún no se ha realizado ninguna llamada" frase="Aquí verá si cada mensaje llegó." />
    }
    if (visibles.length === 0) return <p className="cargando">No hay llamadas con estos filtros.</p>
    return (
      <>
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Cuándo</th>
              <th scope="col">Adulto mayor</th>
              <th scope="col">Mensaje</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.id}>
                <td className="tabla__cuando">{cuandoLegible(new Date(l.fechaHora))}</td>
                <td className="tabla__nombre">{nombreDe(l.adultoMayorId)}</td>
                <td className="tabla__celda-mensaje">
                  <span className="tabla__mensaje--truncado" title={l.mensaje}>
                    {l.mensaje}
                  </span>
                </td>
                <td>
                  <Estado llamada={l} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="lista-tarjetas">
          {visibles.map((l) => (
            <li key={l.id} className="lista-tarjetas__item">
              <div className="lista-tarjetas__fila">
                <span className="fuerte">{cuandoLegible(new Date(l.fechaHora))}</span>
                <InsigniaLlamada estado={l.estado} />
              </div>
              <span>{nombreDe(l.adultoMayorId)}</span>
              <span className="pequeno">{l.mensaje}</span>
              {l.estado === 'failed' && l.motivoFallo ? (
                <span className="pequeno">{motivoLegible(l.motivoFallo.codigo)}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Historial de llamadas"
        subtitulo="Aquí ve si el mensaje llegó. Las llamadas más recientes aparecen primero."
      />
      <div className="filtros">
        <Filtro
          id="filtro-adulto"
          etiqueta="Adulto mayor"
          etiquetaCorta="Adulto"
          valor={filtroAdulto}
          opciones={adultos.map((a) => ({ valor: a.id, texto: a.nombreCompleto }))}
          onCambio={setFiltroAdulto}
        />
        <Filtro
          id="filtro-estado"
          etiqueta="Estado"
          etiquetaCorta="Estado"
          valor={filtroEstado}
          opciones={ESTADOS_LLAMADA.map((e) => ({ valor: e, texto: TEXTO_ESTADO[e] }))}
          onCambio={setFiltroEstado}
        />
      </div>
      <section className="tarjeta tarjeta--tabla" aria-label="Historial de llamadas">
        {contenido()}
        <p className="tabla__nota pequeno">
          Estados posibles: En cola, Sonando, En curso, Completada, Ocupado, Sin respuesta, Fallida y Cancelada.
        </p>
      </section>
    </>
  )
}
