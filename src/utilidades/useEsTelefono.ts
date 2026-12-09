import { useSyncExternalStore } from 'react'

// DISENO §7.5: por debajo de 1024 px se usa el diseño de teléfono.
const CONSULTA = '(max-width: 1023px)'

function suscribir(aviso: () => void) {
  const lista = window.matchMedia(CONSULTA)
  lista.addEventListener('change', aviso)
  return () => lista.removeEventListener('change', aviso)
}

export function useEsTelefono(): boolean {
  return useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches)
}
