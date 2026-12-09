import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { pedir } from '../api'
import { auth } from '../firebase'
import { ContextoSesion, type Sesion } from './contexto'

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null)
  const [nombre, setNombre] = useState('')
  const [cargando, setCargando] = useState(true)
  const [registrando, setRegistrando] = useState(false)

  useEffect(
    () =>
      onAuthStateChanged(auth, (actual) => {
        setUsuario(actual)
        setNombre(actual?.displayName ?? '')
        setCargando(false)
      }),
    [],
  )

  const sesion = useMemo<Sesion>(
    () => ({
      usuario,
      nombre,
      cargando,
      registrando,
      // RN-AUT-10 / RN-AUT-11: guarda el nombre y deja la sesión iniciada.
      registrar: async (nuevoNombre, correo, contrasena) => {
        setRegistrando(true)
        try {
          const credencial = await createUserWithEmailAndPassword(auth, correo, contrasena)
          await updateProfile(credencial.user, { displayName: nuevoNombre })
          setNombre(nuevoNombre)
          await pedir<void>('/usuario', 'POST', { nombre: nuevoNombre })
        } finally {
          setRegistrando(false)
        }
      },
      iniciarSesion: async (correo, contrasena) => {
        await signInWithEmailAndPassword(auth, correo, contrasena)
      },
      cerrarSesion: async () => {
        await signOut(auth)
      },
    }),
    [usuario, nombre, cargando, registrando],
  )

  return <ContextoSesion.Provider value={sesion}>{children}</ContextoSesion.Provider>
}
