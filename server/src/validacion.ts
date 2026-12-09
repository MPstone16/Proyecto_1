// Lectura segura de campos de texto del cuerpo de una solicitud.
export function textoDe(cuerpo: unknown, campo: string): string {
  if (typeof cuerpo !== 'object' || cuerpo === null) return ''
  const valor: unknown = (cuerpo as Record<string, unknown>)[campo]
  return typeof valor === 'string' ? valor : ''
}

// RN-ADM-03
export const MENSAJE_TELEFONO = 'Escriba el número con el código del país, por ejemplo +593 99 000 0303.'

// RN-ADM-02 / RN-ADM-04: se eliminan los espacios; debe quedar en E.164.
// Un número local con cero inicial (0990000303) no tiene "+" y se rechaza.
export function normalizarTelefono(texto: string): string | null {
  const sinEspacios = texto.replace(/\s+/g, '')
  return /^\+[1-9]\d{7,14}$/.test(sinEspacios) ? sinEspacios : null
}
