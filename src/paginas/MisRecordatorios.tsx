import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Bell, Plus } from 'lucide-react'
import { ErrorApi, mensajeDeError, pedir } from '../api'
import { AvisoExito, EncabezadoPagina, EstadoVacio } from '../componentes/Bloques'
import { MensajeError } from '../componentes/Campo'
import { Cargando } from '../componentes/Cargando'
import { DialogoConfirmacion } from '../componentes/DialogoConfirmacion'
import { Filtro } from '../componentes/Filtro'
import { InsigniaProgramado } from '../componentes/Insignia'
import type { AdultoMayor, Recordatorio } from '../tipos'
import { cuandoLegible } from '../utilidades/fechas'

function exitoDe(estado: unknown): string {
  if (typeof estado === 'object' && estado !== null && 'exito' in estado && typeof estado.exito === 'string') {
    return estado.exito
  }
  return ''
}

// M06 · Mis recordatorios y M07 · Confirmación para eliminar (HU-004)
export function MisRecordatorios() {
  const ubicacion = useLocation()
  const navegar = useNavigate()
  const [exito] = useState(() => exitoDe(ubicacion.state))
  const [recordatorios, setRecordatorios] = useState<Recordatorio[] | null>(null)
  const [adultos, setAdultos] = useState<AdultoMayor[]>([])
  const [errorCarga, setErrorCarga] = useState('')
  const [filtroAdulto, setFiltroAdulto] = useState('')
  const [aEliminar, setAEliminar] = useState<Recordatorio | null>(null)
  const [eliminando, setEliminando] = useState(false)
  const [errorEliminar, setErrorEliminar] = useState('')
  const disparador = useRef<HTMLElement | null>(null)

  useEffect(() => {
    // El aviso se muestra una vez; no reaparece al recargar.
    if (ubicacion.state) navegar(ubicacion.pathname, { replace: true, state: null })
  }, [ubicacion.state, ubicacion.pathname, navegar])

  useEffect(() => {
    Promise.all([pedir<Recordatorio[]>('/recordatorios'), pedir<AdultoMayor[]>('/adultos-mayores')])
      .then(([listaRecordatorios, listaAdultos]) => {
        setAdultos(listaAdultos)
        setRecordatorios(listaRecordatorios)
      })
      .catch((error: unknown) => setErrorCarga(mensajeDeError(error)))
  }, [])

  const nombreDe = (id: string) => adultos.find((a) => a.id === id)?.nombreCompleto ?? ''
  // RN-GES-02
  const visibles = (recordatorios ?? []).filter((r) => !filtroAdulto || r.adultoMayorId === filtroAdulto)

  function pedirConfirmacion(recordatorio: Recordatorio, boton: HTMLElement) {
    disparador.current = boton
    setErrorEliminar('')
    setAEliminar(recordatorio)
  }

  function conservar() {
    setAEliminar(null)
    // DISENO §10: el foco vuelve al enlace "Eliminar".
    disparador.current?.focus()
  }

  async function eliminar() {
    if (!aEliminar) return
    setEliminando(true)
    setErrorEliminar('')
    try {
      await pedir<void>(`/recordatorios/${aEliminar.id}`, 'DELETE')
      // RN-GES-06: la lista cambia de inmediato.
      setRecordatorios((actual) => (actual ?? []).filter((r) => r.id !== aEliminar.id))
      setAEliminar(null)
    } catch (error) {
      setErrorEliminar(mensajeDeError(error))
      if (error instanceof ErrorApi && (error.estado === 404 || error.estado === 409)) {
        setRecordatorios((actual) => (actual ?? []).filter((r) => r.id !== aEliminar.id))
      }
    } finally {
      setEliminando(false)
    }
  }

  const botonNuevo = (
    <Link to="/recordatorios/nuevo" className="boton boton--principal">
      <Plus aria-hidden="true" />
      Nuevo recordatorio
    </Link>
  )

  function contenido() {
    if (errorCarga) {
      return (
        <div className="tabla__nota">
          <MensajeError texto={errorCarga} clase="aviso-error" />
        </div>
      )
    }
    if (recordatorios === null) return <Cargando />
    // RN-GES-07
    if (recordatorios.length === 0) {
      return (
        <EstadoVacio
          Icono={Bell}
          titulo="Todavía no tiene recordatorios"
          frase="Cree el primero y el sistema llamará a la hora indicada."
          accion={botonNuevo}
        />
      )
    }
    if (visibles.length === 0) {
      return <p className="cargando">No hay recordatorios para este adulto mayor.</p>
    }
    return (
      <>
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Cuándo</th>
              <th scope="col">Adulto mayor</th>
              <th scope="col">Mensaje</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((r) => (
              <tr key={r.id}>
                <td className="tabla__cuando">{cuandoLegible(new Date(r.fechaHoraProgramada))}</td>
                <td className="tabla__nombre">{nombreDe(r.adultoMayorId)}</td>
                <td className="tabla__celda-mensaje">
                  <span className="tabla__mensaje">{r.mensaje}</span>
                </td>
                <td>
                  <div className="tabla__acciones">
                    <Link to={`/recordatorios/${r.id}/editar`} className="enlace">
                      Editar
                    </Link>
                    <button type="button" className="enlace enlace--peligro" onClick={(e) => pedirConfirmacion(r, e.currentTarget)}>
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="lista-tarjetas">
          {visibles.map((r) => (
            <li key={r.id} className="lista-tarjetas__item">
              <div className="lista-tarjetas__fila">
                <span className="fuerte">{cuandoLegible(new Date(r.fechaHoraProgramada))}</span>
                <InsigniaProgramado />
              </div>
              <span>{nombreDe(r.adultoMayorId)}</span>
              <span className="pequeno">{r.mensaje}</span>
              <div className="lista-tarjetas__acciones">
                <Link to={`/recordatorios/${r.id}/editar`} className="enlace">
                  Editar
                </Link>
                <button type="button" className="enlace enlace--peligro" onClick={(e) => pedirConfirmacion(r, e.currentTarget)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Mis recordatorios"
        subtitulo="Solo se pueden cambiar los que todavía no se han realizado."
        accion={botonNuevo}
      />
      <div className="pila">
        {exito ? <AvisoExito texto={exito} /> : null}
        <div>
          <div className="filtros">
            <Filtro
              id="filtro-adulto"
              etiqueta="Adulto mayor"
              etiquetaCorta="Adulto"
              valor={filtroAdulto}
              opciones={adultos.map((a) => ({ valor: a.id, texto: a.nombreCompleto }))}
              onCambio={setFiltroAdulto}
            />
          </div>
          <section className="tarjeta tarjeta--tabla" aria-label="Recordatorios programados">
            {contenido()}
          </section>
        </div>
      </div>
      <DialogoConfirmacion
        abierto={aEliminar !== null}
        titulo="¿Eliminar este recordatorio?"
        consecuencia="Se cancelará la llamada programada y no se podrá recuperar."
        resumen={
          aEliminar ? (
            <>
              <span className="fuerte">
                {cuandoLegible(new Date(aEliminar.fechaHoraProgramada))} · {nombreDe(aEliminar.adultoMayorId)}
              </span>
              <span>{aEliminar.mensaje}</span>
            </>
          ) : null
        }
        textoConservar="Conservar recordatorio"
        textoEliminar="Eliminar recordatorio"
        eliminando={eliminando}
        error={errorEliminar}
        onConservar={conservar}
        onEliminar={eliminar}
      />
    </>
  )
}
