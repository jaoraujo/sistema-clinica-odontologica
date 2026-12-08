const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function requisitar(caminho, token, opcoes = {}) {
    let resposta;

    try {
        resposta = await fetch(`${API_URL}${caminho}`, {
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            ...opcoes,
        });
    } catch {
        throw new Error('Não foi possível conectar ao servidor.');
    }

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        const erro = new Error(dados.mensagem || 'Erro ao processar a requisição.');
        erro.status = resposta.status;
        throw erro;
    }

    return dados;
}

export function listarUsuarios(token, filtros = {}) {
    const params = new URLSearchParams();

    if (filtros.busca) params.set('busca', filtros.busca);
    if (filtros.perfil && filtros.perfil !== 'Todos') {
        params.set('perfil', filtros.perfil);
    }
    if (filtros.status && filtros.status !== 'Todos') {
        params.set('status', filtros.status);
    }
    if (filtros.pagina) params.set('pagina', String(filtros.pagina));
    if (filtros.limite) params.set('limite', String(filtros.limite));

    return requisitar(`/api/usuarios?${params.toString()}`, token);
}

export function criarUsuario(token, dados) {
    return requisitar('/api/usuarios', token, {
        method: 'POST',
        body: JSON.stringify(dados),
    });
}

export function atualizarUsuario(token, id, dados) {
    return requisitar(`/api/usuarios/${id}`, token, {
        method: 'PUT',
        body: JSON.stringify(dados),
    });
}

export function excluirUsuario(token, id) {
    return requisitar(`/api/usuarios/${id}`, token, {
        method: 'DELETE',
    });
}
