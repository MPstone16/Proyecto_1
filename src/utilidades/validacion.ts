// RN-AUT-03: formato de correo válido antes de enviarse.
export function correoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())
}

// RN-AUT-02
export const LONGITUD_MINIMA_CONTRASENA = 8
