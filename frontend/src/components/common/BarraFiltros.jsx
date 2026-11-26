export default function BarraFiltros({
  buscaId = 'busca',
  buscaLabel,
  buscaPlaceholder,
  busca,
  onBusca,
  filtrosAtivos,
  onLimpar,
  children,
}) {
  return (
    <div className="crud-toolbar">
      <div className="crud-field crud-search">
        <label htmlFor={buscaId}>{buscaLabel}</label>
        <input
          id={buscaId}
          type="search"
          className="lume-input"
          value={busca}
          placeholder={buscaPlaceholder}
          onChange={(e) => onBusca(e.target.value)}
        />
      </div>

      {children}

      {filtrosAtivos && (
        <button type="button" className="lume-btn crud-clear" onClick={onLimpar}>
          Limpar filtros
        </button>
      )}
    </div>
  )
}
