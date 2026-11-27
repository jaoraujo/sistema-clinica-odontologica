
function TabelaConsultas({
                             consultasPaginadas,
                             pacientes,
                             setConsultaEmEdicao,
                             cancelarConsulta
                         }) {
    return (
        <div className="consultas-table-wrap">
            <table className="consultas-table">
                <thead>
                <tr>
                    <th>Paciente</th>
                    <th>Data e horário</th>
                    <th>Status</th>
                    <th>Observação</th>
                    <th>Ações</th>
                </tr>
                </thead>

                <tbody>
                {consultasPaginadas.map((consulta) => (
                    <tr key={consulta._id}>
                        <td>
                            {consulta.pacienteNome ||
                                pacientes.find(
                                    (paciente) =>
                                        paciente._id === consulta.pacienteId
                                )?.nome ||
                                "Paciente não encontrado"}
                        </td>

                        <td>
                            {new Date(consulta.dataHora).toLocaleString(
                                "pt-BR",
                                {
                                    dateStyle: "short",
                                    timeStyle: "short"
                                }
                            )}
                        </td>

                        <td>{consulta.status}</td>

                        <td>{consulta.observacao || "—"}</td>

                        <td className="consultas-col-acoes">
                            <button
                                type="button"
                                onClick={() =>
                                    setConsultaEmEdicao(consulta)
                                }
                                disabled={consulta.status === "cancelada"}
                            >
                                Editar
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    cancelarConsulta(consulta._id)
                                }
                                disabled={consulta.status === "cancelada"}
                            >
                                Cancelar
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}

export default TabelaConsultas;
