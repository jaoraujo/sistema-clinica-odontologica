
import { useState, useEffect, useCallback } from "react";

import FormularioConsulta from "../../components/consultas/FormularioConsulta.jsx";
import FormularioEdicao from "../../components/consultas/FormularioEdicao.jsx";
import FiltrosConsultas from "../../components/consultas/FiltrosConsultas.jsx";
import TabelaConsultas from "../../components/consultas/TabelaConsultas.jsx";
import Paginacao from "../../components/consultas/Paginacao.jsx";

import {
    listarConsultas,
    cadastrarConsulta,
    editarConsulta,
    cancelarConsulta as cancelarConsultaAPI
} from "../../services/consultaService.js";

import "./consultas.css";

function Consultas() {
    const [formularioAberto, setFormularioAberto] = useState(false);

    const [pacienteId, setPacienteId] = useState("");
    const [dataConsulta, setDataConsulta] = useState("");
    const [horarioConsulta, setHorarioConsulta] = useState("");
    const [status, setStatus] = useState("agendada");
    const [observacao, setObservacao] = useState("");

    const [consultas, setConsultas] = useState([]);
    const [consultaEmEdicao, setConsultaEmEdicao] = useState(null);

    const [filtroStatus, setFiltroStatus] = useState("todos");
    const [filtroData, setFiltroData] = useState("");

    const [paginaAtual, setPaginaAtual] = useState(1);
    const [carregando, setCarregando] = useState(false);

    const consultasPorPagina = 5;

    // Temporário: pacientes fictícios até a integração com a API de pacientes
    const pacientes = [
        { _id: "paciente-teste-1", nome: "Maria Silva" },
        { _id: "paciente-teste-2", nome: "João Santos" }
    ];

    // Carrega as consultas do backend
    const carregarConsultas = useCallback(async () => {
        try {
            setCarregando(true);

            const dados = await listarConsultas({
                status: filtroStatus,
                data: filtroData
            });

            setConsultas(dados);
        } catch (erro) {
            alert(erro.message);
        } finally {
            setCarregando(false);
        }
    }, [filtroStatus, filtroData]);

    // Busca as consultas quando a tela abre ou os filtros mudam
    useEffect(() => {
        let ativo = true;

        async function buscarDados() {
            try {
                setCarregando(true);

                const dados = await listarConsultas({
                    status: filtroStatus,
                    data: filtroData
                });

                if (ativo) {
                    setConsultas(dados);
                }
            } catch (erro) {
                if (ativo) {
                    alert(erro.message);
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        buscarDados();

        return () => {
            ativo = false;
        };
    }, [filtroStatus, filtroData]);

    // Cadastra uma consulta no backend
    async function agendarConsulta() {
        if (!pacienteId) {
            alert("Selecione um paciente!");
            return;
        }

        if (!dataConsulta || !horarioConsulta) {
            alert("Preencha a data e o horário da consulta!");
            return;
        }

        const dataHora = `${dataConsulta}T${horarioConsulta}`;

        const pacienteSelecionado = pacientes.find(
            (paciente) => paciente._id === pacienteId
        );

        if (!pacienteSelecionado) {
            alert("Paciente não encontrado. Selecione novamente.");
            return;
        }

        try {
            await cadastrarConsulta({
                pacienteId,
                pacienteNome: pacienteSelecionado.nome,
                dataHora,
                observacao,
                status
            });

            alert("Consulta cadastrada com sucesso!");

            setPacienteId("");
            setDataConsulta("");
            setHorarioConsulta("");
            setStatus("agendada");
            setObservacao("");
            setFormularioAberto(false);

            await carregarConsultas();
        } catch (erro) {
            alert(erro.message);
        }
    }

    // Edita uma consulta no backend
    async function salvarEdicao() {
        if (!consultaEmEdicao) return;

        try {
            const pacienteSelecionado = pacientes.find(
                (paciente) => paciente._id === consultaEmEdicao.pacienteId
            );

            await editarConsulta(consultaEmEdicao._id, {
                pacienteId: consultaEmEdicao.pacienteId,
                pacienteNome:
                    pacienteSelecionado?.nome || consultaEmEdicao.pacienteNome,
                dataHora: consultaEmEdicao.dataHora,
                status: consultaEmEdicao.status,
                observacao: consultaEmEdicao.observacao
            });

            alert("Consulta atualizada com sucesso!");

            setConsultaEmEdicao(null);
            await carregarConsultas();
        } catch (erro) {
            alert(erro.message);
        }
    }

    // Cancela uma consulta no backend
    async function cancelarConsulta(id) {
        const confirmar = window.confirm(
            "Tem certeza que deseja cancelar esta consulta?"
        );

        if (!confirmar) return;

        try {
            await cancelarConsultaAPI(id);

            alert("Consulta cancelada com sucesso!");

            await carregarConsultas();
        } catch (erro) {
            alert(erro.message);
        }
    }

    // Paginação
    const indiceInicial = (paginaAtual - 1) * consultasPorPagina;

    const consultasPaginadas = consultas.slice(
        indiceInicial,
        indiceInicial + consultasPorPagina
    );

    const totalPaginas = Math.ceil(
        consultas.length / consultasPorPagina
    );

    return (
        <section className="consultas-page">
            <div className="lume-page-heading">
                <div>
                    <h1 id="page-title">Minhas Consultas</h1>
                    <p className="consultas-subtitle">
                        Gerencie os agendamentos dos pacientes.
                    </p>
                </div>

                <button
                    type="button"
                    className="lume-btn lume-btn--primary"
                    onClick={() => setFormularioAberto(!formularioAberto)}
                >
                    {formularioAberto
                        ? "Fechar formulário"
                        : "Nova consulta"}
                </button>
            </div>

            {formularioAberto && (
                <FormularioConsulta
                    pacientes={pacientes}
                    pacienteId={pacienteId}
                    setPacienteId={setPacienteId}
                    dataConsulta={dataConsulta}
                    setDataConsulta={setDataConsulta}
                    horarioConsulta={horarioConsulta}
                    setHorarioConsulta={setHorarioConsulta}
                    status={status}
                    setStatus={setStatus}
                    observacao={observacao}
                    setObservacao={setObservacao}
                    agendarConsulta={agendarConsulta}
                />
            )}

            <FormularioEdicao
                consultaEmEdicao={consultaEmEdicao}
                setConsultaEmEdicao={setConsultaEmEdicao}
                pacientes={pacientes}
                salvarEdicao={salvarEdicao}
            />

            <h2>Consultas cadastradas</h2>

            <FiltrosConsultas
                filtroStatus={filtroStatus}
                setFiltroStatus={(valor) => {
                    setFiltroStatus(valor);
                    setPaginaAtual(1);
                }}
                filtroData={filtroData}
                setFiltroData={(valor) => {
                    setFiltroData(valor);
                    setPaginaAtual(1);
                }}
            />

            {carregando ? (
                <p>Carregando consultas...</p>
            ) : (
                <>
                    <TabelaConsultas
                        consultasPaginadas={consultasPaginadas}
                        pacientes={pacientes}
                        setConsultaEmEdicao={setConsultaEmEdicao}
                        cancelarConsulta={cancelarConsulta}
                    />

                    {consultas.length === 0 && (
                        <p>Nenhuma consulta encontrada.</p>
                    )}

                    <Paginacao
                        paginaAtual={paginaAtual}
                        setPaginaAtual={setPaginaAtual}
                        totalPaginas={totalPaginas}
                    />
                </>
            )}
        </section>
    );
}

export default Consultas;
