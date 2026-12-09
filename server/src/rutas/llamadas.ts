import { Router } from 'express'
import { Timestamp } from 'firebase-admin/firestore'
import { uidDe } from '../autenticacion.ts'
import { COLECCIONES, db } from '../firebase.ts'
import { esEstadoLlamada } from '../llamadas.ts'

// HU-006
export const rutasLlamadas = Router()

// RN-HIS-01 / RN-HIS-05: solo las llamadas propias, de la más reciente a la más antigua.
rutasLlamadas.get('/llamadas', async (_req, res) => {
  const consulta = await db.collection(COLECCIONES.llamadas).where('uidPropietario', '==', uidDe(res)).get()
  const lista = consulta.docs
    // Una llamada sin estado todavía no tiene respuesta de Twilio (dura menos de un segundo).
    .filter((documento) => esEstadoLlamada(documento.get('estado')) && documento.get('creadoEn') instanceof Timestamp)
    .map((documento) => {
      const motivo: unknown = documento.get('motivoFallo')
      return {
        id: documento.id,
        adultoMayorId: String(documento.get('adultoMayorId')),
        mensaje: String(documento.get('mensaje')),
        estado: String(documento.get('estado')),
        fechaHora: (documento.get('creadoEn') as Timestamp).toDate().toISOString(),
        motivoFallo:
          typeof motivo === 'object' && motivo !== null
            ? { codigo: String((motivo as Record<string, unknown>).codigo ?? '') }
            : null,
      }
    })
    .sort((a, b) => b.fechaHora.localeCompare(a.fechaHora))
  res.json(lista)
})
