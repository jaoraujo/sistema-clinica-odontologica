
const API_URL = "http://localhost:3000/api/consultas";

export async function listarConsultas(filtros = {}) {
    const parametros = new URLSearchParams();

    Object.entries(filtros).forEach(([chave, valor]) => {
        if (valor && valor !== "todos") {
            parametros.append(chave, valor);
        }
    });

    const query = parametros.toString();
    const url = query ? `${API_URL}?${query}` : API_URL;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error("Não foi possível carregar as consultas.");
    }

    return resposta.json();
}

export async function cadastrarConsulta(dados) {
    const resposta = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao cadastrar consulta.");
    }

    return resultado;
}

export async function editarConsulta(id, dados) {
    const resposta = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao editar consulta.");
    }

    return resultado;
}

export async function cancelarConsulta(id) {
    const resposta = await fetch(`${API_URL}/${id}/cancelar`, {
        method: "PATCH"
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(resultado.mensagem || "Erro ao cancelar consulta.");
    }

    return resultado;
}
