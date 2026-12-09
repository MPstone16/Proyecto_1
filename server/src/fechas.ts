// RN-REC-07: Ecuador continental, GMT-5 fijo (sin horario de verano).
const DESFASE_ECUADOR_HORAS = 5

// RN-REC-08 / RN-REC-09: fecha "AAAA-MM-DD" y hora "HH:MM" de Ecuador → instante absoluto
// con segundos y milisegundos en 0. Devuelve null si la fecha u hora no existen.
export function instanteEcuador(fecha: string, hora: string): Date | null {
  const f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha)
  const h = /^(\d{2}):(\d{2})$/.exec(hora)
  if (!f || !h) return null
  const [anio, mes, dia, horas, minutos] = [f[1], f[2], f[3], h[1], h[2]].map(Number)
  if (horas > 23 || minutos > 59) return null
  const instante = new Date(Date.UTC(anio, mes - 1, dia, horas + DESFASE_ECUADOR_HORAS, minutos, 0, 0))
  const comprobacion = new Date(instante.getTime() - DESFASE_ECUADOR_HORAS * 3_600_000)
  if (comprobacion.getUTCFullYear() !== anio || comprobacion.getUTCMonth() !== mes - 1 || comprobacion.getUTCDate() !== dia) {
    return null
  }
  return instante
}
