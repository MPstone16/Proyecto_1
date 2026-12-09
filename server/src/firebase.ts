import { cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { variable } from './entorno.ts'

// Acepta la clave en formato PEM (con "\n" escapados) o solo el cuerpo en base64.
function clavePrivada(): string {
  const valor = variable('FIREBASE_PRIVATE_KEY').replace(/\\n/g, '\n').trim()
  if (valor.includes('-----BEGIN')) return valor
  const cuerpo = valor.replace(/\s+/g, '').match(/.{1,64}/g)?.join('\n') ?? ''
  return `-----BEGIN PRIVATE KEY-----\n${cuerpo}\n-----END PRIVATE KEY-----\n`
}

// RN-SEG-04: la cuenta de servicio solo vive en el backend.
const app = initializeApp({
  credential: cert({
    projectId: variable('FIREBASE_PROJECT_ID'),
    clientEmail: variable('FIREBASE_CLIENT_EMAIL'),
    privateKey: clavePrivada(),
  }),
})

export const auth = getAuth(app)
export const db = getFirestore(app)

export const COLECCIONES = {
  usuarios: 'usuarios',
  adultosMayores: 'adultosMayores',
  recordatorios: 'recordatorios',
  llamadas: 'llamadas',
} as const
