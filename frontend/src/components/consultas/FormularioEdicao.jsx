
function FormularioEdicao({
                              consultaEmEdicao,
                              setConsultaEmEdicao,
                              pacientes,
                              salvarEdicao
                          }) {
    if (!consultaEmEdicao) return null;

    const dataHora = new Date(consultaEmEdicao.dataHora);

    const dataFormatada = [
        dataHora.getFullYear(),
        String(dataHora.getMonth() + 1).padStart(2, "0"),
        String(dataHora.getDate()).padStart(2, "0")
    ].join("-");

    const horarioFormatado = [
        String(dataHora.getHours()).padStart(2, "0"),
        String(dataHora.getMinutes()).padStart(2, "0")
    ].join(":");

    const atualizarCampo = (campo, valor) => {
        setConsultaEmEdicao({
            ...consultaEmEdicao,
            [campo]: valor
        });
    };

    const atualizarDataHora = (data, horario) => {
        atualizarCampo("dataHora", `${data}T${horario}`);
    };

    return (
        <div className="consultas-form">
            <h3>Editando consulta</h3>

            <div className="consultas-field">
                <label>Paciente:</label>
                <p>
                    {consultaEmEdicao.pacienteNome ||
                        pacientes.find(
                            (paciente) =>
                                paciente._id === consultaEmEdicao.pacienteId
                        )?.nome ||
                        "Paciente não encontrado"}
                </p>
            </div>

            <div className="consultas-field">
                <label htmlFor="dataEdicao">Data:</label>
                <input
                    id="dataEdicao"
                    className="lume-input"
                    type="date"
                    value={dataFormatada}
                    onChange={(e) =>
                        atualizarDataHora(
                            e.target.value,
                            horarioFormatado
                        )
                    }
                />
            </div>

            <div className="consultas-field">
                <label htmlFor="horarioEdicao">Horário:</label>
                <input
                    id="horarioEdicao"
                    className="lume-input"
                    type="time"
                    value={horarioFormatado}
                    onChange={(e) =>
                        atualizarDataHora(
                            dataFormatada,
                            e.target.value
                        )
                    }
                />
            </div>

            <div className="consultas-field">
                <label htmlFor="statusEdicao">Status:</label>
                <select
                    id="statusEdicao"
                    className="lume-input"
                    value={consultaEmEdicao.status}
                    onChange={(e) =>
                        atualizarCampo("status", e.target.value)
                    }
                >
                    <option value="agendada">Agendada</option>
                    <option value="concluida">Concluída</option>
                    <option value="cancelada">Cancelada</option>
                </select>
            </div>

            <div className="consultas-field">
                <label htmlFor="observacaoEdicao">Observação:</label>
                <textarea
                    id="observacaoEdicao"
                    className="lume-input"
                    value={consultaEmEdicao.observacao || ""}
                    onChange={(e) =>
                        atualizarCampo("observacao", e.target.value)
                    }
                />
            </div>

            <button
                type="button"
                className="lume-btn lume-btn--primary"
                onClick={salvarEdicao}
            >
                Salvar alterações
            </button>

            <button
                type="button"
                className="lume-btn"
                onClick={() => setConsultaEmEdicao(null)}
            >
                Fechar edição
            </button>
        </div>
    );
}

export default FormularioEdicao;
