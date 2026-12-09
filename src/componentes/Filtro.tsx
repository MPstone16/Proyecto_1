interface Opcion {
  valor: string
  texto: string
}

interface Props {
  id: string
  etiqueta: string
  etiquetaCorta: string
  valor: string
  opciones: ReadonlyArray<Opcion>
  onCambio: (valor: string) => void
}

// DISENO §6.5: "Etiqueta: Valor ▼", valor por defecto "Todos"; abreviado en teléfono.
export function Filtro({ id, etiqueta, etiquetaCorta, valor, opciones, onCambio }: Props) {
  return (
    <label className="filtro" htmlFor={id}>
      <span className="filtro__etiqueta filtro__etiqueta--larga">{etiqueta}:</span>
      <span className="filtro__etiqueta filtro__etiqueta--corta">{etiquetaCorta}:</span>
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)}>
        <option value="">Todos</option>
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.texto}
          </option>
        ))}
      </select>
      <span className="filtro__flecha" aria-hidden="true">
        ▼
      </span>
    </label>
  )
}
