import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { FirebaseError } from 'firebase/app'
import { mensajeDeError } from '../api'
import { AuthLayout } from '../componentes/AuthLayout'
import { Boton } from '../componentes/Boton'
import { Campo, MensajeError } from '../componentes/Campo'
import { useSesion } from '../sesion/contexto'
import { correoValido, LONGITUD_MINIMA_CONTRASENA } from '../utilidades/validacion'

// RN-AUT-04
const CORREO_REGISTRADO = 'Este correo ya tiene una cuenta. Inicie sesión o use otro correo.'

interface Errores {
  nombre?: string
  correo?: string
  contrasena?: string
}

// M02 · Registro de cuenta (HU-001)
export function CrearCuenta() {
  const { registrar } = useSesion()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral('')
    // RN-AUT-01 a RN-AUT-03
    const nuevos: Errores = {}
    if (!nombre.trim()) nuevos.nombre = 'Escriba su nombre.'
    if (!correo.trim()) nuevos.correo = 'Escriba su correo electrónico.'
    else if (!correoValido(correo)) nuevos.correo = 'Escriba un correo válido, por ejemplo nombre@correo.com.'
    if (!contrasena) nuevos.contrasena = 'Escriba una contraseña.'
    else if (contrasena.length < LONGITUD_MINIMA_CONTRASENA)
      nuevos.contrasena = 'La contraseña debe tener al menos 8 caracteres.'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      await registrar(nombre.trim(), correo.trim(), contrasena)
    } catch (error) {
      if (error instanceof FirebaseError && error.code === 'auth/email-already-in-use') {
        setErrores({ correo: CORREO_REGISTRADO })
      } else if (error instanceof FirebaseError && error.code === 'auth/invalid-email') {
        setErrores({ correo: 'Escriba un correo válido, por ejemplo nombre@correo.com.' })
      } else {
        setErrorGeneral(mensajeDeError(error))
      }
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      display="Cree su cuenta en un minuto."
      lead="Con ella podrá registrar a sus adultos mayores y programar sus recordatorios."
    >
      <form className="auth__formulario" onSubmit={enviar} noValidate>
        <div className="auth__encabezado">
          <h1 className="h1">Crear una cuenta</h1>
          <p className="subtitulo">Todos los campos son obligatorios.</p>
        </div>
        <Campo id="nombre" etiqueta="Nombre" error={errores.nombre}>
          {(control) => (
            <input
              {...control}
              className="campo__control"
              type="text"
              autoComplete="name"
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value)
                setErrores((actuales) => ({ ...actuales, nombre: undefined }))
              }}
            />
          )}
        </Campo>
        <Campo id="correo" etiqueta="Correo electrónico" error={errores.correo}>
          {(control) => (
            <input
              {...control}
              className="campo__control"
              type="email"
              autoComplete="email"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value)
                setErrores((actuales) => ({ ...actuales, correo: undefined }))
              }}
            />
          )}
        </Campo>
        <Campo id="contrasena" etiqueta="Contraseña" ayuda="Use al menos 8 caracteres." error={errores.contrasena}>
          {(control) => (
            <input
              {...control}
              className="campo__control"
              type="password"
              autoComplete="new-password"
              value={contrasena}
              onChange={(e) => {
                setContrasena(e.target.value)
                setErrores((actuales) => ({ ...actuales, contrasena: undefined }))
              }}
            />
          )}
        </Campo>
        {errorGeneral ? <MensajeError texto={errorGeneral} clase="aviso-error" /> : null}
        <Boton type="submit" ancho cargando={enviando}>
          Crear cuenta
        </Boton>
        <p className="auth__alterno">
          ¿Ya tiene cuenta?{' '}
          <Link to="/iniciar-sesion" className="enlace">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
