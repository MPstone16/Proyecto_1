import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { FirebaseError } from 'firebase/app'
import { MENSAJE_CONEXION } from '../api'
import { AuthLayout } from '../componentes/AuthLayout'
import { Boton } from '../componentes/Boton'
import { Campo, MensajeError } from '../componentes/Campo'
import { useSesion } from '../sesion/contexto'
import { correoValido } from '../utilidades/validacion'

// RN-AUT-05: mismo mensaje sin precisar qué dato falló.
const CREDENCIALES_INCORRECTAS = 'Correo o contraseña incorrectos'
const CODIGOS_CREDENCIALES = ['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password', 'auth/invalid-email']

interface Errores {
  correo?: string
  contrasena?: string
}

// M01 · Inicio de sesión (HU-001)
export function IniciarSesion() {
  const { iniciarSesion } = useSesion()
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErrorGeneral('')
    const nuevos: Errores = {}
    if (!correo.trim()) nuevos.correo = 'Escriba su correo electrónico.'
    else if (!correoValido(correo)) nuevos.correo = 'Escriba un correo válido, por ejemplo nombre@correo.com.'
    if (!contrasena) nuevos.contrasena = 'Escriba su contraseña.'
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setEnviando(true)
    try {
      await iniciarSesion(correo.trim(), contrasena)
    } catch (error) {
      const codigo = error instanceof FirebaseError ? error.code : ''
      setErrorGeneral(CODIGOS_CREDENCIALES.includes(codigo) ? CREDENCIALES_INCORRECTAS : MENSAJE_CONEXION)
      setEnviando(false)
    }
  }

  return (
    <AuthLayout
      display="Un mensaje a su hora, con voz."
      lead="Programe un recordatorio y el sistema llama por teléfono a su adulto mayor y se lo lee en voz alta."
      onda
    >
      <form className="auth__formulario" onSubmit={enviar} noValidate>
        <div className="auth__encabezado">
          <h1 className="h1">Iniciar sesión</h1>
          <p className="subtitulo">Ingrese con su correo y su contraseña.</p>
        </div>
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
        <Campo id="contrasena" etiqueta="Contraseña" error={errores.contrasena}>
          {(control) => (
            <input
              {...control}
              className="campo__control"
              type="password"
              autoComplete="current-password"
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
          Iniciar sesión
        </Boton>
        <p className="auth__alterno">
          ¿Aún no tiene cuenta?{' '}
          <Link to="/crear-cuenta" className="enlace">
            Crear una cuenta
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
