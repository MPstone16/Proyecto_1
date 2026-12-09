// Las credenciales se leen de .env.local (CLAUDE.md §6). Nunca llevan prefijo VITE_.
export function variable(nombre: string): string {
  const valor = process.env[nombre]
  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre} en .env.local`)
  }
  return valor
}
