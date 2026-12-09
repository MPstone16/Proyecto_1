import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Users } from 'lucide-react'
import { ErrorApi, mensajeDeError, pedir } from '../api'
import { EncabezadoPagina, EstadoVacio } from '../componentes/Bloques'
import { Boton } from '../componentes/Boton'
import { Campo, MensajeError } from '../componentes/Campo'
import { Cargando } from '../componentes/Cargando'
import { VistaPrevia } from '../componentes/VistaPrevia'
import type { AdultoMayor, Recordatorio } from '../tipos'
import { fechaHoraEcuador, hoyEcuador, instanteEcuador } from '../utilidades/fechas'
import { telefonoLegible } from '../utilidades/telefono'
import { useEsTelefono } from '../utilidades/useEsTelefono'

// RN-REC-04
const MAXIMO_CARACTERES = 250
const MENSAJE_FECHA_PASADA = 'Esa fecha y hora ya pasaron. Elija un momento futuro.'

type CampoFormulario = 'adultoMayorId' | 'fecha' | 'hora' | 'mensaje'
type Errores = Partial<Record<CampoFormulario, string>>
const CAMPOS: ReadonlyArray<string> = ['adultoMayorId', 'fecha', 'hora', 'mensaje']

// M05 · Nuevo recordatorio (HU-003) y su variante "Editar recordatorio" (HU-004)
export function FormularioRecordatorio() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navegar = useNavigate()
  const esTelefono = useEsTelefono()

  const [adultos, setAdultos] = useState<AdultoMayor[] | null>(null)
  const [errorCarga, setErrorCarga] = useState('')
  const [adultoMayorId, setAdultoMayorId] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const cargas: [Promise<AdultoMayor[]>, Promise<Recordatorio[] | null>] = [
      pedir<AdultoMayor[]>('/adultos-mayores'),
      id ? pedir<Recordatorio[]>('/recordatorios') : Promise.resolve(null),
    ]
    Promise.all(cargas)
      .then(([listaAdultos, recordatorios]) => {
        if (id) {
          // RN-GES-04: solo se editan los que siguen programados.
          const actual = recordatorios?.find((r) => r.id === id)
          if (!actual) {
            setErrorCarga('Este recordatorio ya se realizó o fue eliminado, y no se puede cambiar.')
            return
          }
          const valores = fechaHoraEcuador(new Date(actual.fechaHoraProgramada))
          setAdultoMayorId(actual.adultoMayorId)
          setFecha(valores.fecha)
          setHora(valores.hora)
          setMensaje(actual.mensaje)
        }
        setAdultos(listaAdultos)
      })
      .catch((error: unknown) => setErrorCarga(mensajeDeError(error)))
  }, [id])

  const adulto = adultos?.find((a) => a.id === adultoMayorId)
  const instante = fecha && hora ? instanteEcuador(fecha, hora) : null

  // Al corregir un campo desaparece su error (la fecha pasada depende de fecha y hora).
  function limpiarError(...campos: CampoFormulario[]) {
    setErrores((actuales) => {
      const siguientes = { ...actuales }
      for (const campo of campos) delete siguientes[campo]
      return siguientes
    })
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral('')
    // RN-REC-01, RN-REC-03, RN-REC-05
    const nuevos: Errores = {}
    if (!adultoMayorId) nuevos.adultoMayorId = 'Elija un adulto mayor.'
    if (!fecha) nuevos.fecha = 'Elija la fecha.'
    if (!hora) nuevos.hora = 'Elija la hora.'
    if (fecha && hora && !instante) nuevos.fecha = 'Elija una fecha y una hora válidas.'
    if (instante && instante.getTime() <= Date.now()) nuevos.fecha = MENSAJE_FECHA_PASADA
    if (!mensaje.trim()) nuevos.mensaje = 'Escriba el mensaje que escuchará el adulto mayor.'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      if (id) {
        await pedir<Recordatorio>(`/recordatorios/${id}`, 'PUT', { fecha, hora, mensaje })
        navegar('/recordatorios', { state: { exito: 'Cambios guardados.' } })
      } else {
        await pedir<Recordatorio>('/recordatorios', 'POST', { adultoMayorId, fecha, hora, mensaje })
        // RN-REC-10
        navegar('/recordatorios', { state: { exito: `Recordatorio para ${adulto?.nombreCompleto ?? ''} guardado.` } })
      }
    } catch (error) {
      if (error instanceof ErrorApi && CAMPOS.includes(error.campo)) {
        setErrores({ [error.campo]: error.message })
      } else {
        setErrorGeneral(mensajeDeError(error))
      }
      setEnviando(false)
    }
  }

  const vistaPrevia = <VistaPrevia mensaje={mensaje} destinatario={adulto?.nombreCompleto} instante={instante} />

  const encabezado = editando ? (
    <EncabezadoPagina titulo="Editar recordatorio" subtitulo="Elija a quién llamar, cuándo y qué mensaje escuchará." />
  ) : (
    <EncabezadoPagina titulo="Nuevo recordatorio" subtitulo="Elija a quién llamar, cuándo y qué mensaje escuchará." />
  )

  if (errorCarga) {
    return (
      <>
        {encabezado}
        <div className="tarjeta pila">
          <MensajeError texto={errorCarga} clase="aviso-error" />
          <div>
            <Link to="/recordatorios" className="enlace">
              Mis recordatorios
            </Link>
          </div>
        </div>
      </>
    )
  }

  if (adultos === null) {
    return (
      <>
        {encabezado}
        <div className="tarjeta">
          <Cargando />
        </div>
      </>
    )
  }

  if (adultos.length === 0) {
    return (
      <>
        {encabezado}
        <div className="tarjeta">
          <EstadoVacio
            Icono={Users}
            titulo="Aún no ha registrado adultos mayores"
            frase="Agregue uno para poder programar recordatorios."
            accion={
              <Link to="/adultos-mayores" className="boton boton--principal">
                Agregar adulto mayor
              </Link>
            }
          />
        </div>
      </>
    )
  }

  const restantes = MAXIMO_CARACTERES - mensaje.length

  return (
    <>
      {encabezado}
      <div className="columnas columnas--recordatorio">
        <section className="tarjeta" aria-label={editando ? 'Editar recordatorio' : 'Nuevo recordatorio'}>
          <form className="formulario" onSubmit={guardar} noValidate>
            <Campo id="adultoMayorId" etiqueta="Adulto mayor" error={errores.adultoMayorId}>
              {(control) => (
                <select
                  {...control}
                  className="campo__control"
                  value={adultoMayorId}
                  disabled={editando}
                  onChange={(e) => {
                    setAdultoMayorId(e.target.value)
                    limpiarError('adultoMayorId')
                  }}
                >
                  <option value="">Elija un adulto mayor</option>
                  {adultos.map((a) => (
                    <option key={a.id} value={a.id}>
                      {esTelefono ? a.nombreCompleto : `${a.nombreCompleto} · ${telefonoLegible(a.telefonoE164)}`}
                    </option>
                  ))}
                </select>
              )}
            </Campo>

            <div className="fila-doble">
              <Campo id="fecha" etiqueta="Fecha" error={errores.fecha}>
                {(control) => (
                  <input
                    {...control}
                    className="campo__control"
                    type="date"
                    min={hoyEcuador()}
                    value={fecha}
                    onChange={(e) => {
                      setFecha(e.target.value)
                      limpiarError('fecha')
                    }}
                  />
                )}
              </Campo>
              <Campo id="hora" etiqueta="Hora" error={errores.hora}>
                {(control) => (
                  <input
                    {...control}
                    className="campo__control"
                    type="time"
                    step={60}
                    value={hora}
                    onChange={(e) => {
                      setHora(e.target.value)
                      limpiarError('hora', 'fecha')
                    }}
                  />
                )}
              </Campo>
            </div>

            <div className="campo">
              <label htmlFor="mensaje" className="campo__etiqueta">
                Mensaje
              </label>
              <textarea
                id="mensaje"
                className="campo__control"
                maxLength={MAXIMO_CARACTERES}
                value={mensaje}
                aria-invalid={Boolean(errores.mensaje)}
                aria-describedby={errores.mensaje ? 'mensaje-error mensaje-pie' : 'mensaje-pie'}
                onChange={(e) => {
                  setMensaje(e.target.value)
                  limpiarError('mensaje')
                }}
              />
              {errores.mensaje ? <MensajeError id="mensaje-error" texto={errores.mensaje} /> : null}
              <div id="mensaje-pie" className="campo__pie">
                <span className="campo__ayuda">Zona horaria: Ecuador (GMT-5)</span>
                <span className="campo__ayuda">
                  Quedan {restantes} de {MAXIMO_CARACTERES} caracteres
                </span>
              </div>
            </div>

            {esTelefono ? vistaPrevia : null}
            {errorGeneral ? <MensajeError texto={errorGeneral} clase="aviso-error" /> : null}

            <div className="acciones-formulario">
              <Boton type="submit" cargando={enviando}>
                {editando ? 'Guardar cambios' : 'Guardar recordatorio'}
              </Boton>
              <Boton type="button" variante="secundario" onClick={() => navegar('/recordatorios')}>
                Cancelar
              </Boton>
            </div>
          </form>
        </section>
        {esTelefono ? null : vistaPrevia}
      </div>
    </>
  )
}
