// DISENO §6.12 — decorativa, estática y oculta a lectores de pantalla.
const BARRAS: ReadonlyArray<{ alto: number; opacidad: number }> = [
  { alto: 16, opacidad: 0.6 },
  { alto: 28, opacidad: 0.8 },
  { alto: 40, opacidad: 1 },
  { alto: 24, opacidad: 0.7 },
  { alto: 32, opacidad: 0.9 },
  { alto: 20, opacidad: 0.6 },
  { alto: 40, opacidad: 1 },
  { alto: 28, opacidad: 0.8 },
  { alto: 16, opacidad: 0.6 },
  { alto: 32, opacidad: 0.9 },
  { alto: 24, opacidad: 0.7 },
  { alto: 40, opacidad: 1 },
  { alto: 20, opacidad: 0.7 },
  { alto: 28, opacidad: 0.8 },
  { alto: 16, opacidad: 0.6 },
]

export function OndaVoz() {
  return (
    <div className="onda" aria-hidden="true">
      {BARRAS.map((barra, indice) => (
        <span key={indice} style={{ height: `var(--space-${barra.alto})`, opacity: barra.opacidad }} />
      ))}
    </div>
  )
}
