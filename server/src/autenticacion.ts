import type { NextFunction, Request, Response } from 'express'
import { auth } from './firebase.ts'

// RN-AUT-07 / RN-SEG-01: toda ruta /api exige un token de Firebase válido.
export async function verificarToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  const cabecera = req.headers.authorization
  const token = cabecera?.startsWith('Bearer ') ? cabecera.slice('Bearer '.length) : ''
  if (!token) {
    res.status(401).json({ error: 'No autorizado' })
    return
  }
  try {
    const decodificado = await auth.verifyIdToken(token)
    res.locals.uid = decodificado.uid
    res.locals.correo = decodificado.email ?? ''
    next()
  } catch {
    res.status(401).json({ error: 'No autorizado' })
  }
}

// RN-SEG-02: el propietario sale siempre del token, nunca del cuerpo o la URL.
export function uidDe(res: Response): string {
  return String(res.locals.uid)
}

export function correoDe(res: Response): string {
  return String(res.locals.correo)
}
