// Indicador mientras llegan los datos del backend.
export function Cargando() {
  return (
    <div className="cargando" aria-busy="true">
      <span className="boton__indicador" aria-hidden="true" />
      <span className="sr-only">Cargando</span>
    </div>
  )
}
