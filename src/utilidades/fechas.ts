// RN-REC-07 a RN-REC-09: todo se interpreta en Ecuador (GMT-5 fijo, sin horario de verano).
const DESFASE_MS = 5 * 3_600_000
const MS_DIA = 86_400_000

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function enEcuador(instante: Date) {
  const local = new Date(instante.getTime() - DESFASE_MS)
  return {
    anio: local.getUTCFullYear(),
    mes: local.getUTCMonth(),
    dia: local.getUTCDate(),
    diaSemana: local.getUTCDay(),
    horas: local.getUTCHours(),
    minutos: local.getUTCMinutes(),
  }
}

const dosCifras = (n: number) => String(n).padStart(2, '0')

// Fecha "AAAA-MM-DD" y hora "HH:MM" de Ecuador → instante absoluto, segundos en 0 (RN-REC-08).
export function instanteEcuador(fecha: string, hora: string): Date | null {
  const f = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha)
  const h = /^(\d{2}):(\d{2})$/.exec(hora)
  if (!f || !h) return null
  const [anio, mes, dia, horas, minutos] = [f[1], f[2], f[3], h[1], h[2]].map(Number)
  if (horas > 23 || minutos > 59) return null
  const instante = new Date(Date.UTC(anio, mes - 1, dia, horas, minutos) + DESFASE_MS)
  const comprobacion = enEcuador(instante)
  if (comprobacion.anio !== anio || comprobacion.mes !== mes - 1 || comprobacion.dia !== dia) return null
  return instante
}

// Valores para los campos de fecha y hora (edición).
export function fechaHoraEcuador(instante: Date): { fecha: string; hora: string } {
  const p = enEcuador(instante)
  return {
    fecha: `${p.anio}-${dosCifras(p.mes + 1)}-${dosCifras(p.dia)}`,
    hora: `${dosCifras(p.horas)}:${dosCifras(p.minutos)}`,
  }
}

export function hoyEcuador(): string {
  return fechaHoraEcuador(new Date()).fecha
}

// DISENO §9: "8:00 a. m."
export function horaLegible(instante: Date): string {
  const { horas, minutos } = enEcuador(instante)
  return `${horas % 12 || 12}:${dosCifras(minutos)} ${horas < 12 ? 'a. m.' : 'p. m.'}`
}

// DISENO §9 / M06: "Hoy, 8:00 a. m.", "Mañana, 8:00 a. m.", "Ayer, …", "Vie 16 oct, 6:30 p. m."
export function cuandoLegible(instante: Date, ahora: Date = new Date()): string {
  const p = enEcuador(instante)
  const h = enEcuador(ahora)
  const dias = Math.round((Date.UTC(p.anio, p.mes, p.dia) - Date.UTC(h.anio, h.mes, h.dia)) / MS_DIA)
  const dia =
    dias === 0 ? 'Hoy' : dias === 1 ? 'Mañana' : dias === -1 ? 'Ayer' : `${DIAS_CORTOS[p.diaSemana]} ${p.dia} ${MESES_CORTOS[p.mes]}`
  return `${dia}, ${horaLegible(instante)}`
}

// M03: saludo según la hora de Ecuador.
export function saludo(ahora: Date = new Date()): string {
  const { horas } = enEcuador(ahora)
  if (horas < 12) return 'Buenos días'
  if (horas < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

// Vista previa: "miércoles 14 de octubre, 8:00 a. m."
export function fechaPrevia(instante: Date): string {
  const p = enEcuador(instante)
  return `${DIAS[p.diaSemana]} ${p.dia} de ${MESES[p.mes]}, ${horaLegible(instante)}`
}
