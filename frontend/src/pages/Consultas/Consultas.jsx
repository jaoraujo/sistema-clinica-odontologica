import { useMemo, useState } from 'react'
import BarraFiltros from '../../components/common/BarraFiltros'
import Confirmacao from '../../components/common/Confirmacao'
import Paginacao from '../../components/common/Paginacao'
import Toast from '../../components/common/Toast'
import { formatarDataHora, normalizar } from '../../utils/formatters'
import '../../styles/crud.css'
import FormConsulta from './FormConsulta'

const PACIENTES = [
  { _id: '1', nome: 'Ana Beatriz Souza' },
  { _id: '2', nome: 'Bruno Carvalho Lima' },
  { _id: '3', nome: 'Camila Ferreira Alves' },
  { _id: '4', nome: 'Eduarda Martins' },
  { _id: '5', nome: 'Fábio Henrique Gomes' },
  { _id: '6', nome: 'Gabriela Nunes Barbosa' },
]

function dataFutura(dias, hora) {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return `${d.toISOString().slice(0, 10)}T${hora}`
}

const CONSULTAS_INICIAIS = [
  { id: 1, pacienteId: '1', dataHora: dataFutura(1, '09:00'), status: 'agendada', observacao: 'Avaliação inicial' },
  { id: 2, pacienteId: '2', dataHora: dataFutura(1, '10:30'), status: 'agendada', observacao: 'Limpeza de rotina' },
  { id: 3, pacienteId: '3', dataHora: dataFutura(2, '14:00'), status: 'concluida', observacao: 'Retorno ortodôntico' },
  { id: 4, pacienteId: '4', dataHora: dataFutura(3, '15:30'), status: 'cancelada', observacao: 'Remarcação solicitada' },
  { id: 5, pacienteId: '5', dataHora: dataFutura(4, '08:30'), status: 'agendada', observacao: 'Restauração' },
  { id: 6, pacienteId: '6', dataHora: dataFutura(5, '11:00'), status: 'agendada', observacao: 'Clareamento dental' },
]

const STATUS_LABELS = {
  agendada: { label: 'Agendada', className: 'crud-status' },
  concluida: { label: 'Concluída', className: 'crud-status crud-status--success' },
  cancelada: { label: 'Cancelada', className: 'crud-status crud-status--danger' },
}

const ORDENACOES = {
  'data-asc': { label: 'Mais próximas primeiro', fn: (a, b) => a.dataHora.localeCompare(b.dataHora) },
  'data-desc': { label: 'Mais distantes primeiro', fn: (a, b) => b.dataHora.localeCompare(a.dataHora) },
}

export default function Consultas() {
  const [consultas, setConsultas] = useState(CONSULTAS_INICIAIS)
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('todos')
  const [data, setData] = useState('')
  const [ordem, setOrdem] = useState('data-asc')
  const [porPagina, setPorPagina] = useState(5)
  const [pagina, setPagina] = useState(1)
  const [dialogo, setDialogo] = useState(null)
  const [paraExcluir, setParaExcluir] = useState(null)
  const [aviso, setAviso] = useState(null)

  const nomePaciente = (id) => PACIENTES.find((p) => p._id === id)?.nome || 'Paciente não encontrado'

  const filtradas = useMemo(() => {
    const termo = normalizar(busca.trim())
    return consultas
      .filter((c) => {
        if (!termo) return true
        const texto = `${nomePaciente(c.pacienteId)} ${c.observacao}`
        return normalizar(texto).includes(termo)
      })
      .filter((c) => status === 'todos' || c.status === status)
      .filter((c) => !data || c.dataHora.startsWith(data))
      .sort(ORDENACOES[ordem].fn)
  }, [consultas, busca, status, data, ordem])

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / porPagina))
  const paginaAtual = Math.min(pagina, totalPaginas)
  const visiveis = filtradas.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
  const filtrosAtivos = busca !== '' || status !== 'todos' || data !== '' || ordem !== 'data-asc'

  const alterar = (setter) => (event) => {
    setter(event.target.value)
    setPagina(1)
  }

  function limparFiltros() {
    setBusca('')
    setStatus('todos')
    setData('')
    setOrdem('data-asc')
    setPagina(1)
  }

  function salvar(dados) {
    if (dialogo.mode === 'create') {
      setConsultas((atual) => [...atual, { ...dados, id: Date.now() }])
      setAviso('Consulta cadastrada com sucesso.')
    } else {
      setConsultas((atual) => atual.map((c) => (c.id === dados.id ? dados : c)))
      setAviso('Alterações salvas com sucesso.')
    }
    setDialogo(null)
  }

  function excluir() {
    setConsultas((atual) => atual.filter((c) => c.id !== paraExcluir.id))
    setAviso('Consulta excluída com sucesso.')
    setParaExcluir(null)
    setDialogo(null)
  }

  return (
    <section aria-labelledby="page-title">
      <div className="lume-page-heading">
        <div>
          <h1 id="page-title">Consultas</h1>
          <p className="crud-subtitle">Gerencie os agendamentos e atendimentos dos pacientes.</p>
        </div>
        <button type="button" className="lume-btn lume-btn--primary"
          onClick={() => setDialogo({ mode: 'create', consulta: null })}>
          Nova consulta
        </button>
      </div>

      <BarraFiltros
        buscaLabel="Buscar consulta"
        buscaPlaceholder="Paciente ou observação"
        busca={busca}
        onBusca={(valor) => { setBusca(valor); setPagina(1) }}
        filtrosAtivos={filtrosAtivos}
        onLimpar={limparFiltros}
      >
        <div className="crud-field">
          <label htmlFor="filtro-status">Status</label>
          <select id="filtro-status" className="lume-input" value={status} onChange={alterar(setStatus)}>
            <option value="todos">Todos os status</option>
            <option value="agendada">Agendada</option>
            <option value="concluida">Concluída</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <div className="crud-field">
          <label htmlFor="filtro-data">Data</label>
          <input id="filtro-data" type="date" className="lume-input" value={data} onChange={alterar(setData)} />
        </div>
        <div className="crud-field">
          <label htmlFor="ordem-consultas">Ordenar por</label>
          <select id="ordem-consultas" className="lume-input" value={ordem} onChange={alterar(setOrdem)}>
            {Object.entries(ORDENACOES).map(([valor, { label }]) => (
              <option key={valor} value={valor}>{label}</option>
            ))}
          </select>
        </div>
      </BarraFiltros>

      <div className="crud-table-wrap" tabIndex={0}>
        <table className="crud-table">
          <thead>
            <tr>
              <th scope="col">Paciente</th>
              <th scope="col">Data e horário</th>
              <th scope="col">Status</th>
              <th scope="col">Observação</th>
              <th scope="col" className="crud-col-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.length === 0 ? (
              <tr>
                <td colSpan={5} className="crud-vazio">Nenhuma consulta encontrada.</td>
              </tr>
            ) : (
              visiveis.map((c) => {
                const statusInfo = STATUS_LABELS[c.status] || { label: c.status, className: 'crud-status' }
                return (
                  <tr key={c.id}>
                    <td>{nomePaciente(c.pacienteId)}</td>
                    <td>{formatarDataHora(c.dataHora)}</td>
                    <td>
                      <span className={statusInfo.className}>{statusInfo.label}</span>
                    </td>
                    <td>{c.observacao || '—'}</td>
                    <td className="crud-col-acoes">
                      <button type="button" className="lume-btn lume-btn--sm"
                        onClick={() => setDialogo({ mode: 'view', consulta: c })}>
                        Exibir
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      <Paginacao
        pagina={paginaAtual}
        totalPaginas={totalPaginas}
        totalItens={filtradas.length}
        porPagina={porPagina}
        onPagina={setPagina}
        onPorPagina={(n) => { setPorPagina(n); setPagina(1) }}
      />

      {dialogo && (
        <FormConsulta
          key={`${dialogo.mode}-${dialogo.consulta?.id ?? 'nova'}`}
          mode={dialogo.mode}
          consulta={dialogo.consulta}
          pacientes={PACIENTES}
          consultas={consultas}
          onClose={() => setDialogo(null)}
          onCancel={() =>
            dialogo.mode === 'edit'
              ? setDialogo({ mode: 'view', consulta: dialogo.consulta })
              : setDialogo(null)
          }
          onEdit={() => setDialogo({ mode: 'edit', consulta: dialogo.consulta })}
          onDelete={() => setParaExcluir(dialogo.consulta)}
          onSave={salvar}
        />
      )}

      {paraExcluir && (
        <Confirmacao
          message={`A consulta de ${nomePaciente(paraExcluir.pacienteId)} em ${formatarDataHora(paraExcluir.dataHora)} será removida. Esta ação não poderá ser desfeita.`}
          onConfirm={excluir}
          onCancel={() => setParaExcluir(null)}
        />
      )}

      <Toast message={aviso} onClose={() => setAviso(null)} />
    </section>
  )
}
