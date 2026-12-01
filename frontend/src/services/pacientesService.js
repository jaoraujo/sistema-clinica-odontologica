const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function requisitar(caminho, opcoes = {}) {
  let resposta
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes,
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor.')
  }

  const dados = await resposta.json().catch(() => ({}))

  if (!resposta.ok) {
    const erro = new Error(dados.mensagem || 'Erro ao processar a requisição.')
    erro.status = resposta.status
    erro.erros = dados.erros || {}
    throw erro
  }

  return dados
}

export function listarPacientes({ busca, faixa, ordem, pagina, porPagina }) {
  const params = new URLSearchParams()
  if (busca) params.set('busca', busca)
  if (faixa && faixa !== 'todas') params.set('faixa', faixa)
  if (ordem) params.set('ordem', ordem)
  if (pagina) params.set('pagina', String(pagina))
  if (porPagina) params.set('porPagina', String(porPagina))
  return requisitar(`/pacientes?${params.toString()}`)
}

export function criarPaciente(dados) {
  return requisitar('/pacientes', {
    method: 'POST',
    body: JSON.stringify(dados),
  })
}

export function atualizarPaciente(id, dados) {
  return requisitar(`/pacientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  })
}

export function excluirPaciente(id) {
  return requisitar(`/pacientes/${id}`, {
    method: 'DELETE',
  })
}
