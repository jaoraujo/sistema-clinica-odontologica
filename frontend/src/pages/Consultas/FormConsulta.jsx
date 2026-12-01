import { useState } from 'react'
import Campo from '../../components/common/Campo'
import Dialog from '../../components/common/Dialog'

const TITULOS = {
  create: { titulo: 'Nova consulta', subtitulo: 'Preencha os dados para agendar uma consulta.' },
  view: { titulo: 'Dados da consulta', subtitulo: 'Visualização do agendamento.' },
  edit: { titulo: 'Editar consulta', subtitulo: 'Atualize os dados e salve as alterações.' },
}

function inicializarCampos(consulta) {
  if (!consulta) {
    return { pacienteId: '', data: '', horario: '', status: 'agendada', observacao: '' }
  }
  const [data = '', horario = ''] = (consulta.dataHora || '').split('T')
  return {
    id: consulta._id || consulta.id,
    pacienteId: consulta.pacienteId,
    data,
    horario: horario.slice(0, 5),
    status: consulta.status,
    observacao: consulta.observacao || '',
  }
}

function validar(campos, consultas) {
  const erros = {}
  if (!campos.pacienteId) erros.pacienteId = 'Selecione um paciente.'
  if (!campos.data) erros.data = 'Informe a data da consulta.'
  if (!campos.horario) erros.horario = 'Informe o horário.'

  if (campos.data && campos.horario) {
    const dataHora = new Date(`${campos.data}T${campos.horario}`)
    if (campos.status === 'agendada' && dataHora <= new Date()) {
      erros.data = 'A consulta agendada deve ser em uma data futura.'
    } else if (campos.status !== 'cancelada') {
      const conflito = consultas.some((item) => {
        if ((item._id || item.id) === campos.id || item.status === 'cancelada') return false
        const diffMinutos = Math.abs(dataHora - new Date(item.dataHora)) / (1000 * 60)
        return diffMinutos < 30
      })
      if (conflito) {
        erros.horario = 'Já existe uma consulta nesse intervalo de 30 minutos.'
      }
    }
  }

  return erros
}

export default function FormConsulta({
  mode,
  consulta,
  pacientes,
  consultas,
  onClose,
  onCancel,
  onEdit,
  onDelete,
  onSave,
}) {
  const [campos, setCampos] = useState(() => inicializarCampos(consulta))
  const [erros, setErros] = useState({})
  const somenteLeitura = mode === 'view'
  const { titulo, subtitulo } = TITULOS[mode]

  function handleChange(event) {
    const { name, value } = event.target
    setCampos((atual) => ({ ...atual, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const novosErros = validar(campos, consultas)
    setErros(novosErros)
    if (Object.keys(novosErros).length === 0) {
      onSave({
        id: campos.id,
        pacienteId: campos.pacienteId,
        dataHora: `${campos.data}T${campos.horario}`,
        status: campos.status,
        observacao: campos.observacao.trim(),
      })
    }
  }

  return (
    <Dialog onClose={onClose}>
      <form className="lume-dialog-content" onSubmit={handleSubmit} noValidate>
        <header className="lume-dialog-header">
          <div>
            <h2 id="consulta-dialog-title">{titulo}</h2>
            <p id="consulta-dialog-desc">{subtitulo}</p>
          </div>
          <button type="button" className="lume-dialog-close" onClick={onClose} aria-label="Fechar">X</button>
        </header>

        <div className="lume-dialog-body">
          <div className="lume-form-grid">
            <Campo
              id="pacienteId"
              label="Paciente"
              as="select"
              className="lume-field--full"
              value={campos.pacienteId}
              onChange={handleChange}
              disabled={somenteLeitura}
              erro={erros.pacienteId}
            >
              <option value="">Selecione um paciente</option>
              {pacientes.map((p) => (
                <option key={p._id} value={p._id}>{p.nome}</option>
              ))}
            </Campo>

            <Campo
              id="data"
              label="Data"
              type="date"
              value={campos.data}
              onChange={handleChange}
              readOnly={somenteLeitura}
              erro={erros.data}
            />

            <Campo
              id="horario"
              label="Horário"
              type="time"
              value={campos.horario}
              onChange={handleChange}
              readOnly={somenteLeitura}
              erro={erros.horario}
            />

            <Campo
              id="status"
              label="Status"
              as="select"
              className="lume-field--full"
              value={campos.status}
              onChange={handleChange}
              disabled={somenteLeitura}
            >
              <option value="agendada">Agendada</option>
              <option value="concluida">Concluída</option>
              <option value="cancelada">Cancelada</option>
            </Campo>

            <Campo
              id="observacao"
              label="Observação"
              as="textarea"
              className="lume-field--full"
              required={false}
              placeholder="Ex.: Avaliação inicial"
              value={campos.observacao}
              onChange={handleChange}
              readOnly={somenteLeitura}
            />
          </div>
        </div>

        <footer className="lume-dialog-footer">
          {somenteLeitura ? (
            <>
              <button type="button" className="lume-btn lume-btn--danger" onClick={onDelete}>Cancelar consulta</button>
              <button type="button" className="lume-btn lume-btn--primary" onClick={onEdit}>Editar</button>
            </>
          ) : (
            <>
              <button type="button" className="lume-btn" onClick={onCancel}>Cancelar</button>
              <button type="submit" className="lume-btn lume-btn--primary">
                {mode === 'create' ? 'Cadastrar' : 'Salvar'}
              </button>
            </>
          )}
        </footer>
      </form>
    </Dialog>
  )
}
