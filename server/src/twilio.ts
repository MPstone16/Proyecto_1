import twilio from 'twilio'
import { variable } from './entorno.ts'
import type { SolicitarLlamada } from './llamadas.ts'

// RN-SEG-04: las credenciales de Twilio solo viven en el backend.
// El cliente se crea al usarlo, para no exigir variables de Twilio cuando el proveedor es otro.
let cliente: ReturnType<typeof twilio> | null = null
function clienteTwilio(): ReturnType<typeof twilio> {
  cliente ??= twilio(variable('TWILIO_ACCOUNT_SID'), variable('TWILIO_AUTH_TOKEN'))
  return cliente
}

// URL del callback de estado con el identificador de la llamada.
export function urlCallback(llamadaId: string): string {
  const url = new URL(variable('TWILIO_STATUS_CALLBACK_URL'))
  url.searchParams.set('llamadaId', llamadaId)
  return url.toString()
}

// RN-LLA-03 / RN-LLA-05: solo <Say> en español (decisión §12.2: es-MX); sin <Gather> ni grabación.
export function instruccionesTwiml(mensaje: string): string {
  const respuesta = new twilio.twiml.VoiceResponse()
  respuesta.say({ language: 'es-MX' }, mensaje)
  return respuesta.toString()
}

// Cuenta de prueba de Twilio (TWILIO_CUENTA_PRUEBA=true en .env.local): solo admite `to`, una de sus
// plantillas fijas y `statusCallback`. La llamada lee el texto de la plantilla de Twilio, no el del
// recordatorio (que sí se guarda en la llamada); sirve para demostrar la hora y la entrega.
export function esCuentaPrueba(): boolean {
  return (process.env.TWILIO_CUENTA_PRUEBA ?? '').trim().toLowerCase() === 'true'
}
const PLANTILLA_PRUEBA = 'https://webhooks.twilio.com/v1/Voice/Template/voice_text_to_speech'

// RN-LLA-03: destino E.164, número de origen del proyecto e instrucciones TwiML.
export const solicitarLlamadaTwilio: SolicitarLlamada = async ({ telefonoDestino, mensaje, llamadaId }) => {
  const comunes = {
    to: telefonoDestino,
    from: variable('TWILIO_PHONE_NUMBER'),
    statusCallback: urlCallback(llamadaId),
  }
  const llamada = await clienteTwilio().calls.create(
    esCuentaPrueba()
      ? // Solo llega el estado final (POST por defecto): sin "Sonando" ni "En curso".
        { ...comunes, url: PLANTILLA_PRUEBA }
      : {
          ...comunes,
          twiml: instruccionesTwiml(mensaje),
          statusCallbackMethod: 'POST',
          statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        },
  )
  return { sid: llamada.sid, estado: llamada.status }
}

// RN-LLA-09: solo se aceptan notificaciones firmadas por Twilio.
export function firmaValida(firma: string, url: string, parametros: Record<string, string>): boolean {
  return twilio.validateRequest(variable('TWILIO_AUTH_TOKEN'), firma, url, parametros)
}
