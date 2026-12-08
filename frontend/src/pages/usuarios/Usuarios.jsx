import { useEffect, useMemo, useState } from 'react'
import BarraFiltros from '../../components/common/BarraFiltros'
import Confirmacao from '../../components/common/Confirmacao'
import Paginacao from '../../components/common/Paginacao'
import Toast from '../../components/common/Toast'
import { useAuth } from '../../contexts/AuthSession'
import {
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  excluirUsuario,
} from '../../services/usuariosService'
import { normalizar } from '../../utils/formatters'
import '../../styles/crud.css'
import FormUsuario from './FormUsuario'

const ORDENACOES = {
  'nome-asc': { label: 'Nome (A–Z)', fn: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') },
  'nome-desc': { label: 'Nome (Z–A)', fn: (a, b) => b.nome.localeCompare(a.nome, 'pt-BR') },
  'perfil-asc': { label: 'Perfil (A–Z)', fn: (a, b) => a.perfil.localeCompare(b.perfil, 'pt-BR') },
}

export default function Usuarios() {
  const { token } = useAuth()

  const [users, setUsers] = useState([])
  const [busca, setBusca] = useState('')
  const [perfil, setPerfil] = useState('Todos')
  const [ordem, setOrdem] = useState('nome-asc')
  const [porPagina, setPorPagina] = useState(5)
  const [pagina, setPagina] = useState(1)
  const [dialogo, setDialogo] = useState(null)
  const [paraExcluir, setParaExcluir] = useState(null)
  const [aviso, setAviso] = useState(null)

  async function carregarUsuarios() {
    try {
      const resultado = await listarUsuarios(token, { limite: 100 })

      setUsers(
        resultado.usuarios.map((usuario) => ({
          ...usuario,
          id: usuario.id || usuario._id,
        }))
      )
    } catch (erro) {
      setAviso(erro.message)
    }
  }

  useEffect(() => {
    if (token) carregarUsuarios()
  }, [token])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())

    return users
      .filter((u) => !termo || normalizar(`${u.nome} ${u.email}`).includes(termo))
      .filter((u) => perfil === 'Todos' || u.perfil === perfil)
      .sort(ORDENACOES[ordem].fn)
  }, [users, busca, perfil, ordem])

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina))
  const paginaAtual = Math.min(pagina, totalPaginas)
  const visiveis = filtrados.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
  const filtrosAtivos = busca !== '' || perfil !== 'Todos' || ordem !== 'nome-asc'

  const alterar = (setter) => (event) => {
    setter(event.target.value)
    setPagina(1)
  }

  function limparFiltros() {
    setBusca('')
    setPerfil('Todos')
    setOrdem('nome-asc')
    setPagina(1)
  }

  async function salvar(dados) {
    try {
      if (dialogo.mode === 'create') {
        await criarUsuario(token, dados)
        setAviso('Usuário cadastrado com sucesso.')
      } else {
        await atualizarUsuario(token, dialogo.usuario.id, dados)
        setAviso('Alterações salvas com sucesso.')
      }

      setDialogo(null)
      await carregarUsuarios()
    } catch (erro) {
      setAviso(erro.message)
    }
  }

  async function excluir() {
    try {
      await excluirUsuario(token, paraExcluir.id)
      setAviso('Usuário excluído com sucesso.')
      setParaExcluir(null)
      setDialogo(null)
      await carregarUsuarios()
    } catch (erro) {
      setAviso(erro.message)
      setParaExcluir(null)
    }
  }

  return (
    <section aria-labelledby="page-title">
      <div className="lume-page-heading">
        <div>
          <h1 id="page-title">Usuários</h1>
          <p className="crud-subtitle">Organize os membros da equipe e seus perfis de acesso.</p>
        </div>
        <button type="button" className="lume-btn lume-btn--primary"
          onClick={() => setDialogo({ mode: 'create', usuario: null })}>
          Novo usuário
        </button>
      </div>

      <BarraFiltros
        buscaLabel="Buscar usuário"
        buscaPlaceholder="Nome ou e-mail"
        busca={busca}
        onBusca={(valor) => { setBusca(valor); setPagina(1) }}
        filtrosAtivos={filtrosAtivos}
        onLimpar={limparFiltros}
      >
        <div className="crud-field">
          <label htmlFor="filtro-perfil">Perfil</label>
          <select id="filtro-perfil" className="lume-input" value={perfil} onChange={alterar(setPerfil)}>
            <option value="Todos">Todos os perfis</option>
            <option value="Administrador">Administrador</option>
            <option value="Recepcionista">Recepcionista</option>
            <option value="Dentista">Dentista</option>
          </select>
        </div>
        <div className="crud-field">
          <label htmlFor="ordem-usuarios">Ordenar por</label>
          <select id="ordem-usuarios" className="lume-input" value={ordem} onChange={alterar(setOrdem)}>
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
              <th scope="col">Nome</th>
              <th scope="col">E-mail</th>
              <th scope="col">Perfil</th>
              <th scope="col">Status</th>
              <th scope="col" className="crud-col-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.length === 0 ? (
              <tr>
                <td colSpan={5} className="crud-vazio">Nenhum usuário encontrado.</td>
              </tr>
            ) : (
              visiveis.map((u) => (
                <tr key={u.id}>
                  <td>{u.nome}</td>
                  <td>{u.email}</td>
                  <td>{u.perfil}</td>
                  <td>
                    <span className={`crud-status ${u.status === 'Ativo' ? 'crud-status--success' : 'crud-status--muted'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="crud-col-acoes">
                    <button type="button" className="lume-btn lume-btn--sm"
                      onClick={() => setDialogo({ mode: 'view', usuario: u })}>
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
        pagina={paginaAtual}
        totalPaginas={totalPaginas}
        totalItens={filtrados.length}
        porPagina={porPagina}
        onPagina={setPagina}
        onPorPagina={(n) => { setPorPagina(n); setPagina(1) }}
      />

      {dialogo && (
        <FormUsuario
          key={`${dialogo.mode}-${dialogo.usuario?.id ?? 'novo'}`}
          mode={dialogo.mode}
          usuario={dialogo.usuario}
          usuarios={users}
          onClose={() => setDialogo(null)}
          onCancel={() =>
            dialogo.mode === 'edit'
              ? setDialogo({ mode: 'view', usuario: dialogo.usuario })
              : setDialogo(null)
          }
          onEdit={() => setDialogo({ mode: 'edit', usuario: dialogo.usuario })}
          onDelete={() => setParaExcluir(dialogo.usuario)}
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
