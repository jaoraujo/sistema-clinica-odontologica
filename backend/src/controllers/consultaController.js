import Consulta from "../models/Consulta.js";
import Paciente from "../models/Paciente.js";

// LISTAR CONSULTAS E APLICAR FILTROS
export const listarConsultas = async (req, res) => {
    try {
        const { status, data, pacienteId } = req.query;

        const filtro = {};

        if (status && status !== "todos") {
            filtro.status = status;
        }

        if (data) {
            const inicio = new Date(`${data}T00:00:00`);
            const fim = new Date(`${data}T23:59:59.999`);

            filtro.dataHora = {
                $gte: inicio,
                $lte: fim
            };
        }

        if (pacienteId) {
            filtro.pacienteId = pacienteId;
        }

        const consultas = await Consulta.find(filtro).sort({ dataHora: 1 });

        return res.status(200).json(consultas);
    } catch (erro) {
        return res.status(500).json({
            mensagem: "Erro ao listar consultas.",
            erro: erro.message
        });
    }
};

// CADASTRAR CONSULTA
export const cadastrarConsulta = async (req, res) => {
    try {
        const { pacienteId, dataHora, observacao } = req.body;

        if (typeof pacienteId !== "string" || !/^[a-f\d]{24}$/i.test(pacienteId)) {
            return res.status(400).json({
                mensagem: "Informe um ID de paciente válido."
            });
        }

        if (!dataHora) {
            return res.status(400).json({
                mensagem: "Data e horário são obrigatórios."
            });
        }

        const dataInformada = new Date(dataHora);

        if (Number.isNaN(dataInformada.getTime())) {
            return res.status(400).json({
                mensagem: "Data e horário inválidos."
            });
        }

        if (dataInformada <= new Date()) {
            return res.status(400).json({
                mensagem: "A consulta deve ser agendada para o futuro."
            });
        }

        const paciente = await Paciente.findById(pacienteId);

        if (!paciente) {
            return res.status(404).json({
                mensagem: "Paciente não encontrado."
            });
        }

        // Verifica conflito de horário (intervalo de 30 minutos)
        const inicioIntervalo = new Date(
            dataInformada.getTime() - 30 * 60 * 1000
        );

        const fimIntervalo = new Date(
            dataInformada.getTime() + 30 * 60 * 1000
        );

        const conflito = await Consulta.findOne({
            status: { $ne: "cancelada" },
            dataHora: {
                $gt: inicioIntervalo,
                $lt: fimIntervalo
            }
        });

        if (conflito) {
            return res.status(409).json({
                mensagem: "Já existe uma consulta próxima desse horário."
            });
        }

        const consulta = await Consulta.create({
            pacienteId,
            pacienteNome: paciente.nome,
            dataHora: dataInformada,
            observacao
        });

        return res.status(201).json({
            mensagem: "Consulta cadastrada com sucesso.",
            consulta
        });
    } catch (erro) {
        return res.status(500).json({
            mensagem: "Erro ao cadastrar consulta.",
            erro: erro.message
        });
    }
};

// EDITAR CONSULTA
export const editarConsulta = async (req, res) => {
    try {
        const { id } = req.params;
        const { pacienteId, dataHora, status, observacao } = req.body;

        const consultaExistente = await Consulta.findById(id);

        if (!consultaExistente) {
            return res.status(404).json({
                mensagem: "Consulta não encontrada."
            });
        }

        if (consultaExistente.status === "cancelada") {
            return res.status(400).json({
                mensagem: "Não é possível editar uma consulta cancelada."
            });
        }

        if (dataHora) {
            const dataInformada = new Date(dataHora);

            if (Number.isNaN(dataInformada.getTime())) {
                return res.status(400).json({
                    mensagem: "Data e horário inválidos."
                });
            }

            if (dataInformada <= new Date()) {
                return res.status(400).json({
                    mensagem: "A consulta deve ser agendada para o futuro."
                });
            }

            const inicioIntervalo = new Date(
                dataInformada.getTime() - 30 * 60 * 1000
            );

            const fimIntervalo = new Date(
                dataInformada.getTime() + 30 * 60 * 1000
            );

            const conflito = await Consulta.findOne({
                _id: { $ne: id },
                status: { $ne: "cancelada" },
                dataHora: {
                    $gt: inicioIntervalo,
                    $lt: fimIntervalo
                }
            });

            if (conflito) {
                return res.status(409).json({
                    mensagem: "Já existe uma consulta próxima desse horário."
                });
            }
        }

        if (pacienteId !== undefined && pacienteId !== consultaExistente.pacienteId) {
            if (typeof pacienteId !== "string" || !/^[a-f\d]{24}$/i.test(pacienteId)) {
                return res.status(400).json({
                    mensagem: "Informe um ID de paciente válido."
                });
            }

            const paciente = await Paciente.findById(pacienteId);

            if (!paciente) {
                return res.status(404).json({
                    mensagem: "Paciente não encontrado."
                });
            }

            consultaExistente.pacienteId = paciente._id.toString();
            consultaExistente.pacienteNome = paciente.nome;
        }

        consultaExistente.dataHora = dataHora ?? consultaExistente.dataHora;
        consultaExistente.status = status ?? consultaExistente.status;
        consultaExistente.observacao = observacao ?? consultaExistente.observacao;

        await consultaExistente.save();

        return res.status(200).json({
            mensagem: "Consulta atualizada com sucesso.",
            consulta: consultaExistente
        });
    } catch (erro) {
        return res.status(500).json({
            mensagem: "Erro ao editar consulta.",
            erro: erro.message
        });
    }
};

// CANCELAR CONSULTA
export const cancelarConsulta = async (req, res) => {
    try {
        const { id } = req.params;

        const consulta = await Consulta.findById(id);

        if (!consulta) {
            return res.status(404).json({
                mensagem: "Consulta não encontrada."
            });
        }

        if (consulta.status === "cancelada") {
            return res.status(400).json({
                mensagem: "Essa consulta já foi cancelada."
            });
        }

        consulta.status = "cancelada";

        await consulta.save();

        return res.status(200).json({
            mensagem: "Consulta cancelada com sucesso.",
            consulta
        });
    } catch (erro) {
        return res.status(500).json({
            mensagem: "Erro ao cancelar consulta.",
            erro: erro.message
        });
    }
};