const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function requisitar(caminho, dados) {
    let resposta;

    try {
        resposta = await fetch(`${API_URL}${caminho}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dados),
        });
    } catch {
        throw new Error('Não foi possível conectar ao servidor.');
    }

    const resultado = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || 'Erro ao processar a requisição.');
    }

    return resultado;
}

export function fazerLogin(dados) {
    return requisitar('/api/auth/login', dados);
}

export function cadastrarConta(dados) {
    return requisitar('/api/auth/cadastro', dados);
}
