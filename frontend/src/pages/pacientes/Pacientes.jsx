import { useEffect, useState } from 'react'
import BarraFiltros from '../../components/common/BarraFiltros'
import Confirmacao from '../../components/common/Confirmacao'
import Paginacao from '../../components/common/Paginacao'
import Toast from '../../components/common/Toast'
import {
  atualizarPaciente,
  criarPaciente,
  excluirPaciente,
  listarPacientes,
} from '../../services/pacientesService'
import { formatarData } from '../../utils/formatters'
import '../../styles/crud.css'
import FormPaciente from './FormPaciente'

const FAIXAS = [
  { value: 'todas', label: 'Todas as idades' },
  { value: '0-17', label: 'Até 17 anos' },
  { value: '18-39', label: '18 a 39 anos' },
  { value: '40-59', label: '40 a 59 anos' },
  { value: '60+', label: '60 anos ou mais' },
]

const ORDENACOES = {
  'nome-asc': 'Nome (A–Z)',
  'nome-desc': 'Nome (Z–A)',
  'nasc-desc': 'Mais jovens primeiro',
  'nasc-asc': 'Mais velhos primeiro',
}

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([])
  const [paginacao, setPaginacao] = useState({ pagina: 1, porPagina: 5, totalItens: 0, totalPaginas: 1 })
  const [busca, setBusca] = useState('')
  const [faixa, setFaixa] = useState('todas')
  const [ordem, setOrdem] = useState('nome-asc')
  const [porPagina, setPorPagina] = useState(5)
  const [pagina, setPagina] = useState(1)
  const [recarregar, setRecarregar] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erroConexao, setErroConexao] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [errosServidor, setErrosServidor] = useState({})
  const [dialogo, setDialogo] = useState(null)
  const [paraExcluir, setParaExcluir] = useState(null)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    let ativo = true
    const timer = setTimeout(async () => {
      setCarregando(true)
      setErroConexao(null)
      try {
        const resposta = await listarPacientes({
          busca: busca.trim(),
          faixa,
          ordem,
          pagina,
          porPagina,
        })
        if (!ativo) return
        setPacientes(resposta.dados || [])
        setPaginacao(resposta.paginacao || { pagina, porPagina, totalItens: 0, totalPaginas: 1 })
      } catch (erro) {
        if (!ativo) return
        setPacientes([])
        setErroConexao(erro.message || 'Erro ao carregar pacientes.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }, busca ? 250 : 0)

    return () => {
      ativo = false
      clearTimeout(timer)
    }
  }, [busca, faixa, ordem, pagina, porPagina, recarregar])

  const filtrosAtivos = busca !== '' || faixa !== 'todas' || ordem !== 'nome-asc'

  const alterar = (setter) => (event) => {
    setter(event.target.value)
    setPagina(1)
  }

  function limparFiltros() {
    setBusca('')
    setFaixa('todas')
    setOrdem('nome-asc')
    setPagina(1)
  }

  function abrirDialogo(novoDialogo) {
    setErrosServidor({})
    setDialogo(novoDialogo)
  }

  async function salvar(dados) {
    setSalvando(true)
    setErrosServidor({})
    try {
      const payload = {
        nome: dados.nome,
        cpf: dados.cpf,
        email: dados.email,
        telefone: dados.telefone,
        dataNascimento: dados.dataNascimento,
      }
      if (dialogo.mode === 'create') {
        await criarPaciente(payload)
        setAviso('Paciente cadastrado com sucesso.')
      } else {
        await atualizarPaciente(dados._id, payload)
        setAviso('Alterações salvas com sucesso.')
      }
      setDialogo(null)
      setRecarregar((n) => n + 1)
    } catch (erro) {
      if (erro.erros && Object.keys(erro.erros).length > 0) {
        setErrosServidor(erro.erros)
      } else {
        setAviso(erro.message || 'Não foi possível salvar o paciente.')
      }
    } finally {
      setSalvando(false)
    }
  }

  async function excluir() {
    setSalvando(true)
    try {
      await excluirPaciente(paraExcluir._id)
      setAviso('Paciente excluído com sucesso.')
      setParaExcluir(null)
      setDialogo(null)
      setRecarregar((n) => n + 1)
    } catch (erro) {
      setAviso(erro.message || 'Não foi possível excluir o paciente.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <section aria-labelledby="page-title">
      <div className="lume-page-heading">
        <div>
          <h1 id="page-title">Pacientes</h1>
          <p className="crud-subtitle">Consulte, cadastre e atualize os pacientes da clínica.</p>
        </div>
        <button type="button" className="lume-btn lume-btn--primary"
          onClick={() => abrirDialogo({ mode: 'create', paciente: null })}>
          Novo paciente
        </button>
      </div>

      <BarraFiltros
        buscaLabel="Buscar paciente"
        buscaPlaceholder="Nome, CPF, e-mail ou telefone"
        busca={busca}
        onBusca={(valor) => { setBusca(valor); setPagina(1) }}
        filtrosAtivos={filtrosAtivos}
        onLimpar={limparFiltros}
      >
        <div className="crud-field">
          <label htmlFor="faixa">Faixa etária</label>
          <select id="faixa" className="lume-input" value={faixa} onChange={alterar(setFaixa)}>
            {FAIXAS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div className="crud-field">
          <label htmlFor="ordem">Ordenar por</label>
          <select id="ordem" className="lume-input" value={ordem} onChange={alterar(setOrdem)}>
            {Object.entries(ORDENACOES).map(([valor, label]) => (
              <option key={valor} value={valor}>{label}</option>
            ))}
          </select>
        </div>
      </BarraFiltros>

      <div className="crud-table-wrap" tabIndex={0}>
        <table className="crud-table">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">CPF</th>
              <th scope="col">E-mail</th>
              <th scope="col">Telefone</th>
              <th scope="col">Nascimento</th>
              <th scope="col" className="crud-col-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr>
                <td colSpan={6} className="crud-vazio">Carregando pacientes...</td>
              </tr>
            ) : erroConexao ? (
              <tr>
                <td colSpan={6} className="crud-vazio">
                  {erroConexao}{' '}
                  <button type="button" className="lume-btn lume-btn--sm" onClick={() => setRecarregar((n) => n + 1)}>
                    Tentar novamente
                  </button>
                </td>
              </tr>
            ) : pacientes.length === 0 ? (
              <tr>
                <td colSpan={6} className="crud-vazio">Nenhum paciente encontrado.</td>
              </tr>
            ) : (
              pacientes.map((p) => (
                <tr key={p._id}>
                  <td>{p.nome}</td>
                  <td>{p.cpf}</td>
                  <td>{p.email}</td>
                  <td>{p.telefone}</td>
                  <td>{formatarData(p.dataNascimento)}</td>
                  <td className="crud-col-acoes">
                    <button type="button" className="lume-btn lume-btn--sm"
                      onClick={() => abrirDialogo({ mode: 'view', paciente: p })}>
                      Exibir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Paginacao
        pagina={paginacao.pagina}
        totalPaginas={paginacao.totalPaginas}
        totalItens={paginacao.totalItens}
        porPagina={porPagina}
        onPagina={setPagina}
        onPorPagina={(n) => { setPorPagina(n); setPagina(1) }}
      />

      {dialogo && (
        <FormPaciente
          key={`${dialogo.mode}-${dialogo.paciente?._id ?? 'novo'}`}
          mode={dialogo.mode}
          paciente={dialogo.paciente}
          salvando={salvando}
          errosServidor={errosServidor}
          onClose={() => setDialogo(null)}
          onCancel={() =>
            dialogo.mode === 'edit'
              ? abrirDialogo({ mode: 'view', paciente: dialogo.paciente })
              : setDialogo(null)
          }
          onEdit={() => abrirDialogo({ mode: 'edit', paciente: dialogo.paciente })}
          onDelete={() => setParaExcluir(dialogo.paciente)}
          onSave={salvar}
        />
      )}

      {paraExcluir && (
        <Confirmacao
          message={`O cadastro de ${paraExcluir.nome} será removido. Esta ação não poderá ser desfeita.`}
          onConfirm={excluir}
          onCancel={() => setParaExcluir(null)}
        />
      )}

      <Toast message={aviso} onClose={() => setAviso(null)} />
    </section>
  )
}
