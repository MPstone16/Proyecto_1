import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Bell, Plus } from 'lucide-react'
import { mensajeDeError, pedir } from '../api'
import { EncabezadoPagina, EstadoVacio } from '../componentes/Bloques'
import { MensajeError } from '../componentes/Campo'
import { Cargando } from '../componentes/Cargando'
import { InsigniaLlamada, InsigniaProgramado } from '../componentes/Insignia'
import { useSesion } from '../sesion/contexto'
import type { AdultoMayor, Llamada, Recordatorio } from '../tipos'
import { cuandoLegible, saludo } from '../utilidades/fechas'

interface Datos {
  recordatorios: Recordatorio[]
  adultos: AdultoMayor[]
  llamadas: Llamada[]
}

// M03 · Panel de inicio (HU-007): próximas llamadas y acceso a "Nuevo recordatorio" (RN-UI-02).
export function Inicio() {
  const { nombre } = useSesion()
  const [datos, setDatos] = useState<Datos | null>(null)
  const [errorCarga, setErrorCarga] = useState('')

  useEffect(() => {
    Promise.all([pedir<Recordatorio[]>('/recordatorios'), pedir<AdultoMayor[]>('/adultos-mayores'), pedir<Llamada[]>('/llamadas')])
      .then(([recordatorios, adultos, llamadas]) => setDatos({ recordatorios, adultos, llamadas }))
      .catch((error: unknown) => setErrorCarga(mensajeDeError(error)))
  }, [])

  const nombreDe = (id: string) => datos?.adultos.find((a) => a.id === id)?.nombreCompleto ?? ''
  const ultima = datos?.llamadas[0]

  const botonNuevo = (
    <Link to="/recordatorios/nuevo" className="boton boton--principal">
      <Plus aria-hidden="true" />
      Nuevo recordatorio
    </Link>
  )

  function tabla() {
    if (!datos) return null
    if (datos.recordatorios.length === 0) {
      return (
        <EstadoVacio
          Icono={Bell}
          titulo="Todavía no tiene recordatorios"
          frase="Cree el primero y el sistema llamará a la hora indicada."
          accion={botonNuevo}
        />
      )
    }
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
            {datos.recordatorios.map((r) => (
              <tr key={r.id}>
                <td className="tabla__cuando">{cuandoLegible(new Date(r.fechaHoraProgramada))}</td>
                <td className="tabla__nombre">{nombreDe(r.adultoMayorId)}</td>
                <td className="tabla__celda-mensaje">
                  <span className="tabla__mensaje">{r.mensaje}</span>
                </td>
                <td>
                  <InsigniaProgramado />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="lista-tarjetas">
          {datos.recordatorios.map((r) => (
            <li key={r.id} className="lista-tarjetas__item">
              <div className="lista-tarjetas__fila">
                <span className="fuerte">{cuandoLegible(new Date(r.fechaHoraProgramada))}</span>
                <InsigniaProgramado />
              </div>
              <span>{nombreDe(r.adultoMayorId)}</span>
              <span className="pequeno">{r.mensaje}</span>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <>
      <EncabezadoPagina
        titulo={`${saludo()}, ${nombre}`}
        subtitulo="Estas son las próximas llamadas programadas."
        accion={botonNuevo}
      />
      {errorCarga ? (
        <div className="tarjeta">
          <MensajeError texto={errorCarga} clase="aviso-error" />
        </div>
      ) : !datos ? (
        <div className="tarjeta">
          <Cargando />
        </div>
      ) : (
        <>
          <div className="kpis">
            <div className="tarjeta kpi">
              <span className="pequeno">Llamadas programadas</span>
              <span className="kpi__cifra">{datos.recordatorios.length}</span>
            </div>
            <div className="tarjeta kpi">
              <span className="pequeno">Adultos mayores registrados</span>
              <span className="kpi__cifra">{datos.adultos.length}</span>
            </div>
            <div className="tarjeta kpi">
              <span className="pequeno">Última llamada</span>
              {ultima ? (
                <>
                  <div>
                    <InsigniaLlamada estado={ultima.estado} />
                  </div>
                  <span className="pequeno">
                    {cuandoLegible(new Date(ultima.fechaHora))} · {nombreDe(ultima.adultoMayorId)}
                  </span>
                </>
              ) : (
                <span className="pequeno">Aún no se ha realizado ninguna llamada</span>
              )}
            </div>
          </div>
          <section className="tarjeta tarjeta--tabla" aria-labelledby="titulo-proximas">
            <h2 id="titulo-proximas" className="h2 tarjeta__titulo">
              Próximas llamadas
            </h2>
            {tabla()}
          </section>
        </>
      )}
    </>
  )
}
