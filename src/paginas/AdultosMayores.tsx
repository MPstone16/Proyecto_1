import { useEffect, useState, type FormEvent } from 'react'
import { Users } from 'lucide-react'
import { ErrorApi, mensajeDeError, pedir } from '../api'
import { AvisoExito, EncabezadoPagina, EstadoVacio } from '../componentes/Bloques'
import { Boton } from '../componentes/Boton'
import { Campo, MensajeError } from '../componentes/Campo'
import { Cargando } from '../componentes/Cargando'
import type { AdultoMayor } from '../tipos'
import { MENSAJE_TELEFONO, normalizarTelefono, telefonoLegible } from '../utilidades/telefono'

interface Errores {
  nombreCompleto?: string
  telefono?: string
}

// M04 · Adultos mayores (HU-002)
export function AdultosMayores() {
  const [lista, setLista] = useState<AdultoMayor[] | null>(null)
  const [errorCarga, setErrorCarga] = useState('')
  const [nombreCompleto, setNombreCompleto] = useState('')
  const [telefono, setTelefono] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [exito, setExito] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    pedir<AdultoMayor[]>('/adultos-mayores')
      .then(setLista)
      .catch((error: unknown) => setErrorCarga(mensajeDeError(error)))
  }, [])

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setExito('')
    setErrorGeneral('')
    // RN-ADM-01 a RN-ADM-04
    const nuevos: Errores = {}
    if (!nombreCompleto.trim()) nuevos.nombreCompleto = 'Escriba el nombre completo.'
    if (!normalizarTelefono(telefono)) nuevos.telefono = MENSAJE_TELEFONO
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      const nuevo = await pedir<AdultoMayor>('/adultos-mayores', 'POST', { nombreCompleto: nombreCompleto.trim(), telefono })
      // RN-ADM-05
      setLista((actual) =>
        [...(actual ?? []), nuevo].sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es')),
      )
      setExito(`Perfil de ${nuevo.nombreCompleto} guardado.`)
      setNombreCompleto('')
      setTelefono('')
    } catch (error) {
      if (error instanceof ErrorApi && (error.campo === 'nombreCompleto' || error.campo === 'telefono')) {
        setErrores({ [error.campo]: error.message })
      } else {
        setErrorGeneral(mensajeDeError(error))
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Adultos mayores"
        subtitulo="Personas a las que se les enviarán los recordatorios. Ellas solo reciben la llamada; no necesitan una cuenta."
      />
      <div className="columnas columnas--adultos">
        <div className="pila">
          {exito ? <AvisoExito texto={exito} /> : null}
          <section className="tarjeta tarjeta--tabla" aria-label="Lista de adultos mayores">
            {errorCarga ? (
              <div className="tabla__nota">
                <MensajeError texto={errorCarga} clase="aviso-error" />
              </div>
            ) : lista === null ? (
              <Cargando />
            ) : lista.length === 0 ? (
              <EstadoVacio
                Icono={Users}
                titulo="Aún no ha registrado adultos mayores"
                frase="Agregue uno para poder programar recordatorios."
              />
            ) : (
              <>
                <table className="tabla">
                  <thead>
                    <tr>
                      <th scope="col">Nombre</th>
                      <th scope="col">Teléfono</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((adulto) => (
                      <tr key={adulto.id}>
                        <td className="fuerte">{adulto.nombreCompleto}</td>
                        <td>{telefonoLegible(adulto.telefonoE164)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="lista-tarjetas">
                  {lista.map((adulto) => (
                    <li key={adulto.id} className="lista-tarjetas__item">
                      <span className="fuerte">{adulto.nombreCompleto}</span>
                      <span>{telefonoLegible(adulto.telefonoE164)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>

        <section className="tarjeta" aria-labelledby="titulo-agregar">
          <h2 id="titulo-agregar" className="h2 tarjeta__titulo">
            Agregar adulto mayor
          </h2>
          <form className="formulario" onSubmit={guardar} noValidate>
            <Campo id="nombreCompleto" etiqueta="Nombre completo" error={errores.nombreCompleto}>
              {(control) => (
                <input
                  {...control}
                  className="campo__control"
                  type="text"
                  autoComplete="off"
                  value={nombreCompleto}
                  onChange={(e) => {
                setNombreCompleto(e.target.value)
                setErrores((actuales) => ({ ...actuales, nombreCompleto: undefined }))
              }}
                />
              )}
            </Campo>
            <Campo id="telefono" etiqueta="Número de teléfono" error={errores.telefono}>
              {(control) => (
                <input
                  {...control}
                  className="campo__control"
                  type="tel"
                  autoComplete="off"
                  inputMode="tel"
                  value={telefono}
                  onChange={(e) => {
                setTelefono(e.target.value)
                setErrores((actuales) => ({ ...actuales, telefono: undefined }))
              }}
                />
              )}
            </Campo>
            {errorGeneral ? <MensajeError texto={errorGeneral} clase="aviso-error" /> : null}
            <div className="acciones-formulario">
              <Boton type="submit" cargando={enviando}>
                Guardar perfil
              </Boton>
            </div>
          </form>
        </section>
      </div>
    </>
  )
}
