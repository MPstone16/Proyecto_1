import { Router } from 'express'
import { FieldValue } from 'firebase-admin/firestore'
import { correoDe, uidDe } from '../autenticacion.ts'
import { COLECCIONES, db } from '../firebase.ts'
import { textoDe } from '../validacion.ts'

// RN-AUT-01 / RN-AUT-10: el nombre del familiar se guarda en su perfil de usuario.
export const rutasUsuario = Router()

rutasUsuario.post('/usuario', async (req, res) => {
  const nombre = textoDe(req.body, 'nombre').trim()
  if (!nombre) {
    res.status(400).json({ error: 'Escriba su nombre.' })
    return
  }
  const uid = uidDe(res)
  const referencia = db.collection(COLECCIONES.usuarios).doc(uid)
  const existente = await referencia.get()
  if (!existente.exists) {
    await referencia.set({ uid, nombre, correo: correoDe(res), creadoEn: FieldValue.serverTimestamp() })
  }
  res.status(204).end()
})
