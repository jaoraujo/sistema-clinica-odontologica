import { useState } from 'react'
import Campo from '../../components/common/Campo'
import Dialog from '../../components/common/Dialog'
import { mascararCpf, mascararTelefone, validarCpf } from '../../utils/formatters'

const VAZIO = { nome: '', cpf: '', email: '', telefone: '', dataNascimento: '' }

const TITULOS = {
  create: { titulo: 'Novo paciente', subtitulo: 'Preencha os dados para cadastrar um paciente.' },
  view: { titulo: 'Dados do paciente', subtitulo: 'Visualização do cadastro.' },
  edit: { titulo: 'Editar paciente', subtitulo: 'Atualize os dados e salve as alterações.' },
}

function validar(campos) {
  const erros = {}
  const hoje = new Date().toISOString().slice(0, 10)
  if (!campos.nome.trim()) erros.nome = 'Informe o nome completo.'
  if (!campos.cpf.replace(/\D/g, '')) erros.cpf = 'Informe o CPF.'
  else if (!validarCpf(campos.cpf)) erros.cpf = 'Informe um CPF válido.'
  if (!campos.email.trim()) erros.email = 'Informe o e-mail.'
  else if (!/^\S+@\S+\.\S+$/.test(campos.email)) erros.email = 'Informe um e-mail válido.'
  if (campos.telefone.replace(/\D/g, '').length < 10) erros.telefone = 'Informe um telefone com DDD.'
  if (!campos.dataNascimento) erros.dataNascimento = 'Informe a data de nascimento.'
  else if (campos.dataNascimento > hoje) erros.dataNascimento = 'A data não pode ser futura.'
  return erros
}

export default function FormPaciente({
  mode,
  paciente,
  salvando = false,
  errosServidor = {},
  onClose,
  onCancel,
  onEdit,
  onDelete,
  onSave,
}) {
  const [campos, setCampos] = useState(paciente ?? VAZIO)
  const [erros, setErros] = useState({})
  const somenteLeitura = mode === 'view'
  const { titulo, subtitulo } = TITULOS[mode]
  const errosExibidos = { ...errosServidor, ...erros }

  function handleChange(event) {
    const { name, value } = event.target
    setCampos((atual) => ({
      ...atual,
      [name]: name === 'telefone' ? mascararTelefone(value) : name === 'cpf' ? mascararCpf(value) : value,
    }))
    if (erros[name] || errosServidor[name]) {
      setErros((atual) => ({ ...atual, [name]: undefined }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const novosErros = validar(campos)
    setErros(novosErros)
    if (Object.keys(novosErros).length === 0) {
      onSave({
        ...campos,
        nome: campos.nome.trim(),
        cpf: mascararCpf(campos.cpf),
        email: campos.email.trim(),
      })
    }
  }

  return (
    <Dialog onClose={onClose}>
      <form className="lume-dialog-content" onSubmit={handleSubmit} noValidate>
        <header className="lume-dialog-header">
          <div>
            <h2 id="paciente-dialog-title">{titulo}</h2>
            <p id="paciente-dialog-desc">{subtitulo}</p>
          </div>
          <button type="button" className="lume-dialog-close" onClick={onClose} aria-label="Fechar">X</button>
        </header>

        <div className="lume-dialog-body">
          <div className="lume-form-grid">
            <Campo id="nome" label="Nome completo" className="lume-field--full" value={campos.nome}
              onChange={handleChange} readOnly={somenteLeitura} erro={errosExibidos.nome} autoComplete="off" />
            <Campo id="cpf" label="CPF" inputMode="numeric" placeholder="000.000.000-00" value={campos.cpf}
              onChange={handleChange} readOnly={somenteLeitura} erro={errosExibidos.cpf} autoComplete="off" />
            <Campo id="dataNascimento" label="Data de nascimento" type="date"
              max={new Date().toISOString().slice(0, 10)} value={campos.dataNascimento}
              onChange={handleChange} readOnly={somenteLeitura} erro={errosExibidos.dataNascimento} />
            <Campo id="email" label="E-mail" type="email" value={campos.email}
              onChange={handleChange} readOnly={somenteLeitura} erro={errosExibidos.email} autoComplete="off" />
            <Campo id="telefone" label="Telefone" type="tel" inputMode="tel" placeholder="(00) 00000-0000"
              value={campos.telefone} onChange={handleChange} readOnly={somenteLeitura} erro={errosExibidos.telefone} />
          </div>
        </div>

        <footer className="lume-dialog-footer">
          {somenteLeitura ? (
            <>
              <button type="button" className="lume-btn lume-btn--danger" onClick={onDelete} disabled={salvando}>
                Excluir
              </button>
              <button type="button" className="lume-btn lume-btn--primary" onClick={onEdit} disabled={salvando}>
                Editar
              </button>
            </>
          ) : (
            <>
              <button type="button" className="lume-btn" onClick={onCancel} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" className="lume-btn lume-btn--primary" disabled={salvando}>
                {salvando ? 'Salvando...' : mode === 'create' ? 'Cadastrar' : 'Salvar'}
              </button>
            </>
          )}
        </footer>
      </form>
    </Dialog>
  )
}
