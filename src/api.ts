import { auth } from './firebase'

export const MENSAJE_CONEXION = 'No se pudo conectar con el servidor. Revise su conexión e inténtelo de nuevo.'

export class ErrorApi extends Error {
  readonly estado: number
  readonly campo: string

  constructor(estado: number, mensaje: string, campo = '') {
    super(mensaje)
    this.estado = estado
    this.campo = campo
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE'

// RN-AUT-06: cada solicitud al backend lleva el token de identidad.
export async function pedir<T>(ruta: string, metodo: Metodo = 'GET', cuerpo?: unknown): Promise<T> {
  const usuario = auth.currentUser
  if (!usuario) throw new ErrorApi(401, MENSAJE_CONEXION)
  const token = await usuario.getIdToken()

  let respuesta: Response
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(cuerpo === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ErrorApi(0, MENSAJE_CONEXION)
  }

  if (respuesta.status === 204) return undefined as T
  const datos: unknown = await respuesta.json().catch(() => null)
  if (!respuesta.ok) {
    const objeto = typeof datos === 'object' && datos !== null ? (datos as Record<string, unknown>) : {}
    const mensaje = typeof objeto.error === 'string' ? objeto.error : MENSAJE_CONEXION
    const campo = typeof objeto.campo === 'string' ? objeto.campo : ''
    throw new ErrorApi(respuesta.status, mensaje, campo)
  }
  return datos as T
}

export function mensajeDeError(error: unknown): string {
  return error instanceof ErrorApi ? error.message : MENSAJE_CONEXION
}
