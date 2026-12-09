// RN-ADM-03
export const MENSAJE_TELEFONO = 'Escriba el número con el código del país, por ejemplo +593 99 000 0303.'

// RN-ADM-02 / RN-ADM-04: se eliminan los espacios y debe quedar en E.164.
export function normalizarTelefono(texto: string): string | null {
  const sinEspacios = texto.replace(/\s+/g, '')
  return /^\+[1-9]\d{7,14}$/.test(sinEspacios) ? sinEspacios : null
}

// DISENO §9: teléfonos agrupados para lectura, "+593 99 000 0101".
export function telefonoLegible(e164: string): string {
  const ecuador = /^\+593(\d{2})(\d{3})(\d{4})$/.exec(e164)
  return ecuador ? `+593 ${ecuador[1]} ${ecuador[2]} ${ecuador[3]}` : e164
}
