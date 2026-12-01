
import { useEffect, useMemo, useState } from 'react'

import BarraFiltros from '../../components/common/BarraFiltros'
import Confirmacao from '../../components/common/Confirmacao'
import Paginacao from '../../components/common/Paginacao'
import Toast from '../../components/common/Toast'
import FormConsulta from './FormConsulta'

import {
    listarConsultas,
    cadastrarConsulta,
    editarConsulta,
    cancelarConsulta,
} from '../../services/consultaService'

import { listarPacientes } from '../../services/pacientesService'
import { formatarDataHora, normalizar } from '../../utils/formatters'
import '../../styles/crud.css'

const STATUS_LABELS = {
    agendada: { label: 'Agendada', className: 'crud-status' },
    concluida: { label: 'Concluída', className: 'crud-status crud-status--success' },
    cancelada: { label: 'Cancelada', className: 'crud-status crud-status--danger' },
}

const ORDENACOES = {
    'data-asc': {
        label: 'Mais próximas primeiro',
        fn: (a, b) => new Date(a.dataHora) - new Date(b.dataHora),
    },
    'data-desc': {
        label: 'Mais distantes primeiro',
        fn: (a, b) => new Date(b.dataHora) - new Date(a.dataHora),
    },
}

export default function Consultas() {
    const [consultas, setConsultas] = useState([])
    const [pacientes, setPacientes] = useState([])

    const [busca, setBusca] = useState('')
    const [status, setStatus] = useState('todos')
    const [data, setData] = useState('')
    const [ordem, setOrdem] = useState('data-asc')

    const [porPagina, setPorPagina] = useState(5)
    const [pagina, setPagina] = useState(1)

    const [dialogo, setDialogo] = useState(null)
    const [paraCancelar, setParaCancelar] = useState(null)
    const [aviso, setAviso] = useState(null)
    const [carregando, setCarregando] = useState(true)
    const [salvando, setSalvando] = useState(false)
    const [erroConexao, setErroConexao] = useState(null)

    async function carregarDados() {
        setCarregando(true)
        setErroConexao(null)

        try {
            const [consultasCarregadas, respostaPacientes] = await Promise.all([
                listarConsultas(),
                listarPacientes({
                    pagina: 1,
                    porPagina: 1000,
                    ordem: 'nome-asc',
                }),
            ])

            setConsultas(consultasCarregadas)
            setPacientes(respostaPacientes.dados || [])
        } catch (erro) {
            setErroConexao(erro.message || 'Não foi possível carregar os dados.')
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregarDados()
    }, [])

    function nomePaciente(id) {
        return pacientes.find((paciente) => paciente._id === id)?.nome
            || consultas.find((consulta) => consulta.pacienteId === id)?.pacienteNome
            || 'Paciente não encontrado'
    }

    const filtradas = useMemo(() => {
        const termo = normalizar(busca.trim())

        return consultas
            .filter((consulta) => {
                const texto = `${nomePaciente(consulta.pacienteId)} ${consulta.observacao || ''}`
                return !termo || normalizar(texto).includes(termo)
            })
            .filter((consulta) => status === 'todos' || consulta.status === status)
            .filter((consulta) => !data || consulta.dataHora.startsWith(data))
            .sort(ORDENACOES[ordem].fn)
    }, [consultas, pacientes, busca, status, data, ordem])

    const totalPaginas = Math.max(1, Math.ceil(filtradas.length / porPagina))
    const paginaAtual = Math.min(pagina, totalPaginas)

    const visiveis = filtradas.slice(
        (paginaAtual - 1) * porPagina,
        paginaAtual * porPagina
    )

    const filtrosAtivos =
        busca !== '' || status !== 'todos' || data !== '' || ordem !== 'data-asc'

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

    async function salvar(dados) {
        const pacienteSelecionado = pacientes.find(
            (paciente) => paciente._id === dados.pacienteId
        )

        if (!pacienteSelecionado) {
            setAviso('Selecione um paciente cadastrado.')
            return
        }

        setSalvando(true)

        try {
            const payload = {
                pacienteId: dados.pacienteId,
                pacienteNome: pacienteSelecionado.nome,
                dataHora: dados.dataHora,
                status: dados.status,
                observacao: dados.observacao,
            }

            if (dialogo.mode === 'create') {
                await cadastrarConsulta(payload)
                setAviso('Consulta cadastrada com sucesso.')
            } else {
                await editarConsulta(dialogo.consulta._id, payload)
                setAviso('Consulta atualizada com sucesso.')
            }

            setDialogo(null)
            await carregarDados()
        } catch (erro) {
            setAviso(erro.message || 'Não foi possível salvar a consulta.')
        } finally {
            setSalvando(false)
        }
    }

    async function confirmarCancelamento() {
        if (!paraCancelar) return

        setSalvando(true)

        try {
            await cancelarConsulta(paraCancelar._id)
            setAviso('Consulta cancelada com sucesso.')
            setParaCancelar(null)
            setDialogo(null)
            await carregarDados()
        } catch (erro) {
            setAviso(erro.message || 'Não foi possível cancelar a consulta.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <section aria-labelledby="page-title">
            <div className="lume-page-heading">
                <div>
                    <h1 id="page-title">Consultas</h1>
                    <p className="crud-subtitle">
                        Gerencie os agendamentos e atendimentos dos pacientes.
                    </p>
                </div>

                <button
                    type="button"
                    className="lume-btn lume-btn--primary"
                    onClick={() => setDialogo({ mode: 'create', consulta: null })}
                    disabled={pacientes.length === 0}
                >
                    Nova consulta
                </button>
            </div>

            <BarraFiltros
                buscaLabel="Buscar consulta"
                buscaPlaceholder="Paciente ou observação"
                busca={busca}
                onBusca={(valor) => {
                    setBusca(valor)
                    setPagina(1)
                }}
                filtrosAtivos={filtrosAtivos}
                onLimpar={limparFiltros}
            >
                <div className="crud-field">
                    <label htmlFor="filtro-status">Status</label>
                    <select
                        id="filtro-status"
                        className="lume-input"
                        value={status}
                        onChange={alterar(setStatus)}
                    >
                        <option value="todos">Todos os status</option>
                        <option value="agendada">Agendada</option>
                        <option value="concluida">Concluída</option>
                        <option value="cancelada">Cancelada</option>
                    </select>
                </div>

                <div className="crud-field">
                    <label htmlFor="filtro-data">Data</label>
                    <input
                        id="filtro-data"
                        type="date"
                        className="lume-input"
                        value={data}
                        onChange={alterar(setData)}
                    />
                </div>

                <div className="crud-field">
                    <label htmlFor="ordem-consultas">Ordenar por</label>
                    <select
                        id="ordem-consultas"
                        className="lume-input"
                        value={ordem}
                        onChange={alterar(setOrdem)}
                    >
                        {Object.entries(ORDENACOES).map(([valor, item]) => (
                            <option key={valor} value={valor}>
                                {item.label}
                            </option>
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
                    {carregando ? (
                        <tr>
                            <td colSpan={5} className="crud-vazio">
                                Carregando consultas...
                            </td>
                        </tr>
                    ) : erroConexao ? (
                        <tr>
                            <td colSpan={5} className="crud-vazio">
                                {erroConexao}{' '}
                                <button
                                    type="button"
                                    className="lume-btn lume-btn--sm"
                                    onClick={carregarDados}
                                >
                                    Tentar novamente
                                </button>
                            </td>
                        </tr>
                    ) : visiveis.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="crud-vazio">
                                Nenhuma consulta encontrada.
                            </td>
                        </tr>
                    ) : (
                        visiveis.map((consulta) => {
                            const statusInfo = STATUS_LABELS[consulta.status] || {
                                label: consulta.status,
                                className: 'crud-status',
                            }

                            return (
                                <tr key={consulta._id}>
                                    <td>{nomePaciente(consulta.pacienteId)}</td>
                                    <td>{formatarDataHora(consulta.dataHora)}</td>
                                    <td>
                      <span className={statusInfo.className}>
                        {statusInfo.label}
                      </span>
                                    </td>
                                    <td>{consulta.observacao || '—'}</td>
                                    <td className="crud-col-acoes">
                                        <button
                                            type="button"
                                            className="lume-btn lume-btn--sm"
                                            onClick={() => setDialogo({ mode: 'view', consulta })}
                                        >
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
                onPorPagina={(quantidade) => {
                    setPorPagina(quantidade)
                    setPagina(1)
                }}
            />

            {dialogo && (
                <FormConsulta
                    key={`${dialogo.mode}-${dialogo.consulta?._id || 'nova'}`}
                    mode={dialogo.mode}
                    consulta={dialogo.consulta}
                    pacientes={pacientes}
                    consultas={consultas}
                    salvando={salvando}
                    onClose={() => setDialogo(null)}
                    onCancel={() =>
                        dialogo.mode === 'edit'
                            ? setDialogo({ mode: 'view', consulta: dialogo.consulta })
                            : setDialogo(null)
                    }
                    onEdit={() => setDialogo({ mode: 'edit', consulta: dialogo.consulta })}
                    onDelete={() => setParaCancelar(dialogo.consulta)}
                    onSave={salvar}
                />
            )}

            {paraCancelar && (
                <Confirmacao
                    message={`A consulta de ${nomePaciente(paraCancelar.pacienteId)} em ${formatarDataHora(paraCancelar.dataHora)} será cancelada. Deseja continuar?`}
                    onConfirm={confirmarCancelamento}
                    onCancel={() => setParaCancelar(null)}
                />
            )}

            <Toast message={aviso} onClose={() => setAviso(null)} />
        </section>
    )
}
