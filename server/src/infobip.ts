import { createHmac, timingSafeEqual } from 'node:crypto'
import { variable } from './entorno.ts'
import type { EstadoLlamada, MotivoFallo, SolicitarLlamada } from './llamadas.ts'

// Proveedor de voz Infobip (API "Advanced voice message", POST /tts/3/advanced).
// RN-SEG-04: la clave de la API solo vive en el backend.

function urlBase(): string {
  const base = variable('INFOBIP_BASE_URL').replace(/\/+$/, '')
  return base.startsWith('http') ? base : `https://${base}`
}

// Infobip espera los números sin el signo "+".
function sinMas(telefono: string): string {
  return telefono.replace(/^\+/, '')
}

// RN-LLA-09: Infobip no firma sus reportes; la URL lleva una firma HMAC del id de la llamada
// calculada con la clave de la API, que solo conocen el servidor y quien la generó.
function firmaDe(llamadaId: string): string {
  return createHmac('sha256', variable('INFOBIP_API_KEY')).update(llamadaId).digest('hex')
}

export function firmaInfobipValida(llamadaId: string, firma: string): boolean {
  const esperada = Buffer.from(firmaDe(llamadaId))
  const recibida = Buffer.from(firma)
  return esperada.length === recibida.length && timingSafeEqual(esperada, recibida)
}

export function urlNotificacion(llamadaId: string): string {
  const url = new URL(variable('INFOBIP_NOTIFY_URL'))
  url.searchParams.set('llamadaId', llamadaId)
  url.searchParams.set('firma', firmaDe(llamadaId))
  return url.toString()
}

interface EstadoInfobip {
  groupName?: string
  id?: number
  name?: string
  description?: string
}

interface RespuestaEnvio {
  bulkId?: string
  messages?: { messageId?: string; status?: EstadoInfobip }[]
  requestError?: { serviceException?: { messageId?: string; text?: string } }
}

class ErrorInfobip extends Error {
  code: string
  constructor(codigo: string, mensaje: string) {
    super(mensaje)
    this.code = codigo
  }
}

// RN-LLA-03 / RN-LLA-05: destino E.164, número de origen del proyecto y texto leído en español
// (decisión §12.2: es-MX). Sin DTMF ni grabación.
export const solicitarLlamadaInfobip: SolicitarLlamada = async ({ telefonoDestino, mensaje, llamadaId }) => {
  const respuesta = await fetch(`${urlBase()}/tts/3/advanced`, {
    method: 'POST',
    headers: {
      Authorization: `App ${variable('INFOBIP_API_KEY')}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      messages: [
        {
          from: sinMas(variable('INFOBIP_FROM')),
          destinations: [{ to: sinMas(telefonoDestino) }],
          text: mensaje,
          language: 'es-mx',
          notifyUrl: urlNotificacion(llamadaId),
          notifyContentType: 'application/json',
          callbackData: llamadaId,
        },
      ],
    }),
  })
  const cuerpo = (await respuesta.json().catch(() => ({}))) as RespuestaEnvio
  if (!respuesta.ok) {
    const excepcion = cuerpo.requestError?.serviceException
    throw new ErrorInfobip(excepcion?.messageId ?? String(respuesta.status), excepcion?.text ?? `HTTP ${respuesta.status}`)
  }
  const enviado = cuerpo.messages?.[0]
  const estado = enviado?.status
  // RN-LLA-07: Infobip puede aceptar la petición pero rechazar el mensaje.
  if (!enviado?.messageId || (estado?.groupName && estado.groupName !== 'PENDING')) {
    throw new ErrorInfobip(estado?.name ?? 'SIN_ID', estado?.description ?? 'Infobip no aceptó la llamada')
  }
  return { sid: enviado.messageId, estado: 'queued' }
}

export interface ReporteInfobip {
  messageId?: string
  callbackData?: string
  status?: EstadoInfobip
  error?: EstadoInfobip
}

// Traduce el reporte final de Infobip a los estados de REGLAS §6.2.
// Infobip solo informa el resultado final: no hay "Sonando" ni "En curso".
export function estadoDeReporte(reporte: ReporteInfobip): { estado: EstadoLlamada; motivoFallo?: MotivoFallo } | null {
  const grupo = reporte.status?.groupName
  if (!grupo || grupo === 'PENDING') return null
  if (grupo === 'DELIVERED') return { estado: 'completed' }
  const nombreError = reporte.error?.name ?? ''
  if (nombreError.includes('BUSY')) return { estado: 'busy' }
  if (nombreError.includes('NO_ANSWER')) return { estado: 'no-answer' }
  if (nombreError.includes('CANCEL')) return { estado: 'canceled' }
  return {
    estado: 'failed',
    motivoFallo: {
      codigo: String(reporte.error?.id ?? reporte.status?.id ?? ''),
      mensaje: [reporte.error?.name, reporte.error?.description ?? reporte.status?.description].filter(Boolean).join(': '),
    },
  }
}
