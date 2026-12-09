import { Router } from 'express'
import { FieldValue } from 'firebase-admin/firestore'
import { uidDe } from '../autenticacion.ts'
import { COLECCIONES, db } from '../firebase.ts'
import { MENSAJE_TELEFONO, normalizarTelefono, textoDe } from '../validacion.ts'

// HU-002: solo crear y consultar (RN-ADM-08). El perfil no crea cuenta (RN-ADM-07).
export const rutasAdultosMayores = Router()

// RN-ADM-06: cada familiar ve únicamente los perfiles que creó.
rutasAdultosMayores.get('/adultos-mayores', async (_req, res) => {
  const consulta = await db.collection(COLECCIONES.adultosMayores).where('uidPropietario', '==', uidDe(res)).get()
  const lista = consulta.docs
    .map((documento) => ({
      id: documento.id,
      nombreCompleto: String(documento.get('nombreCompleto')),
      telefonoE164: String(documento.get('telefonoE164')),
    }))
    .sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'))
  res.json(lista)
})

rutasAdultosMayores.post('/adultos-mayores', async (req, res) => {
  // RN-ADM-01
  const nombreCompleto = textoDe(req.body, 'nombreCompleto').trim()
  if (!nombreCompleto) {
    res.status(400).json({ error: 'Escriba el nombre completo.', campo: 'nombreCompleto' })
    return
  }
  // RN-ADM-02 a RN-ADM-04
  const telefonoE164 = normalizarTelefono(textoDe(req.body, 'telefono'))
  if (!telefonoE164) {
    res.status(400).json({ error: MENSAJE_TELEFONO, campo: 'telefono' })
    return
  }
  const referencia = await db.collection(COLECCIONES.adultosMayores).add({
    uidPropietario: uidDe(res),
    nombreCompleto,
    telefonoE164,
    creadoEn: FieldValue.serverTimestamp(),
  })
  res.status(201).json({ id: referencia.id, nombreCompleto, telefonoE164 })
})
