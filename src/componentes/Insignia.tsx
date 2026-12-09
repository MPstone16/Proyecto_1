import { TEXTO_ESTADO, VARIANTE_ESTADO, type EstadoLlamada } from '../utilidades/estados'

// DISENO §6.6 / RN-HIS-03: texto + color + punto, nunca solo color.
export function InsigniaProgramado() {
  return <span className="insignia insignia--programado">Programado</span>
}

export function InsigniaLlamada({ estado }: { estado: EstadoLlamada }) {
  return <span className={`insignia insignia--${VARIANTE_ESTADO[estado]}`}>{TEXTO_ESTADO[estado]}</span>
}
