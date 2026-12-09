import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'

export interface Sesion {
  usuario: User | null
  nombre: string
  cargando: boolean
  registrando: boolean
  registrar: (nombre: string, correo: string, contrasena: string) => Promise<void>
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>
  cerrarSesion: () => Promise<void>
}

export const ContextoSesion = createContext<Sesion | null>(null)

export function useSesion(): Sesion {
  const sesion = useContext(ContextoSesion)
  if (!sesion) throw new Error('useSesion debe usarse dentro de ProveedorSesion')
  return sesion
}
