import { useState } from 'react'
import Campo from '../../components/common/Campo'
import Dialog from '../../components/common/Dialog'

const VAZIO = {
  nome: '',
  email: '',
  senha: '',
  perfil: 'Recepcionista',
  status: 'Ativo'
}

const TITULOS = {
  create: { titulo: 'Novo usuário', subtitulo: 'Preencha os dados para cadastrar um usuário.' },
  view: { titulo: 'Dados do usuário', subtitulo: 'Visualização do cadastro.' },
  edit: { titulo: 'Editar usuário', subtitulo: 'Atualize os dados e salve as alterações.' },
}

function validar(campos, usuarios, mode) {
  const erros = {}
  if (!campos.nome.trim()) erros.nome = 'Informe o nome completo.'
  if (!campos.email.trim()) erros.email = 'Informe o e-mail.'
  else if (!/^\S+@\S+\.\S+$/.test(campos.email)) erros.email = 'Informe um e-mail válido.'
  else {
    const email = campos.email.trim().toLowerCase()
    const duplicado = usuarios.some((u) => u.id !== campos.id && u.email.toLowerCase() === email)
    if (duplicado) erros.email = 'Este e-mail já está cadastrado.'
  }
  if (mode === 'create') {
    if (!campos.senha) {
      erros.senha = 'Informe uma senha.'
    } else if (campos.senha.length < 6) {
      erros.senha = 'A senha deve ter pelo menos 6 caracteres.'
    }
  }
  return erros
}

export default function FormUsuario({ mode, usuario, usuarios, onClose, onCancel, onEdit, onDelete, onSave }) {
  const [campos, setCampos] = useState(usuario ?? VAZIO)
  const [erros, setErros] = useState({})
  const somenteLeitura = mode === 'view'
  const { titulo, subtitulo } = TITULOS[mode]

  function handleChange(event) {
    const { name, value } = event.target
    setCampos((atual) => ({ ...atual, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const novosErros = validar(campos, usuarios, mode)
    setErros(novosErros)
    if (Object.keys(novosErros).length === 0) {
      onSave({
        ...campos,
        nome: campos.nome.trim(),
        email: campos.email.trim(),
      })
    }
  }

  return (
    <Dialog onClose={onClose}>
      <form className="lume-dialog-content" onSubmit={handleSubmit} noValidate>
        <header className="lume-dialog-header">
          <div>
            <h2 id="usuario-dialog-title">{titulo}</h2>
            <p id="usuario-dialog-desc">{subtitulo}</p>
          </div>
          <button type="button" className="lume-dialog-close" onClick={onClose} aria-label="Fechar">X</button>
        </header>

        <div className="lume-dialog-body">
          <div className="lume-form-grid">
            <Campo
              id="nome"
              label="Nome completo"
              className="lume-field--full"
              value={campos.nome}
              onChange={handleChange}
              readOnly={somenteLeitura}
              erro={erros.nome}
              autoComplete="off"
            />
            <Campo
              id="email"
              label="E-mail"
              type="email"
              className="lume-field--full"
              value={campos.email}
              onChange={handleChange}
              readOnly={somenteLeitura}
              erro={erros.email}
              autoComplete="off"
            />
            {mode === 'create' && (
              <Campo
                id="senha"
                label="Senha"
                type="password"
                value={campos.senha}
                onChange={handleChange}
                erro={erros.senha}
                autoComplete="new-password"
              />
            )}
            <Campo
              id="perfil"
              label="Perfil"
              as="select"
              value={campos.perfil}
              onChange={handleChange}
              disabled={somenteLeitura}
            >
              <option value="Administrador">Administrador</option>
              <option value="Recepcionista">Recepcionista</option>
              <option value="Dentista">Dentista</option>
            </Campo>
            <Campo
              id="status"
              label="Status"
              as="select"
              value={campos.status}
              onChange={handleChange}
              disabled={somenteLeitura}
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
            </Campo>
          </div>
        </div>

        <footer className="lume-dialog-footer">
          {somenteLeitura ? (
            <>
              <button type="button" className="lume-btn lume-btn--danger" onClick={onDelete}>Excluir</button>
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
