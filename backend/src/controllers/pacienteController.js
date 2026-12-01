import Paciente from "../models/Paciente.js";

const ORDENACOES = {
  "nome-asc": { nome: 1 },
  "nome-desc": { nome: -1 },
  "nasc-desc": { dataNascimento: -1, nome: 1 },
  "nasc-asc": { dataNascimento: 1, nome: 1 }
};

const ACENTOS = {
  a: "[aáàâãä]",
  e: "[eéèêë]",
  i: "[iíìîï]",
  o: "[oóòôõö]",
  u: "[uúùûü]",
  c: "[cç]"
};

function regexSemAcento(texto) {
  const padrao = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[aeiouc]/g, (l) => ACENTOS[l]);
  return new RegExp(padrao, "i");
}

function dataMenosAnos(anos) {
  const hoje = new Date();
  const ano = hoje.getFullYear() - anos;
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function filtroFaixaEtaria(faixa) {
  if (faixa === "0-17") return { $gt: dataMenosAnos(18) };
  if (faixa === "18-39") return { $lte: dataMenosAnos(18), $gt: dataMenosAnos(40) };
  if (faixa === "40-59") return { $lte: dataMenosAnos(40), $gt: dataMenosAnos(60) };
  if (faixa === "60+") return { $lte: dataMenosAnos(60) };
  return null;
}

async function checarDuplicidade({ cpf, email }, idIgnorado) {
  const filtro = { $or: [{ cpf }, { email }] };
  if (idIgnorado) filtro._id = { $ne: idIgnorado };

  const existentes = await Paciente.find(filtro).lean();
  const erros = {};
  for (const item of existentes) {
    if (item.cpf === cpf) erros.cpf = "Já existe um paciente cadastrado com este CPF.";
    if (item.email === email) erros.email = "Já existe um paciente cadastrado com este e-mail.";
  }
  return erros;
}

export async function listarPacientes(req, res) {
  try {
    const busca = (req.query.busca || "").trim();
    const faixa = req.query.faixa || "todas";
    const ordem = req.query.ordem || "nome-asc";
    const pagina = Number(req.query.pagina) || 1;
    const porPagina = Number(req.query.porPagina) || 10;

    const filtro = {};

    if (busca) {
      const regexTexto = regexSemAcento(busca);
      const condicoes = [
        { nome: regexTexto },
        { email: regexTexto },
        { telefone: regexTexto },
        { cpf: regexTexto }
      ];

      const digitos = busca.replace(/\D/g, "");
      if (digitos) {
        const regexDigitos = new RegExp(digitos.split("").join("\\D*"));
        condicoes.push({ cpf: regexDigitos }, { telefone: regexDigitos });
      }

      filtro.$or = condicoes;
    }

    const filtroFaixa = filtroFaixaEtaria(faixa);
    if (filtroFaixa) filtro.dataNascimento = filtroFaixa;

    const totalItens = await Paciente.countDocuments(filtro);
    const totalPaginas = Math.max(1, Math.ceil(totalItens / porPagina));
    const paginaAtual = Math.min(pagina, totalPaginas);

    const dados = await Paciente.find(filtro)
      .collation({ locale: "pt", strength: 1 })
      .sort(ORDENACOES[ordem] || ORDENACOES["nome-asc"])
      .skip((paginaAtual - 1) * porPagina)
      .limit(porPagina);

    return res.status(200).json({
      dados,
      paginacao: { pagina: paginaAtual, porPagina, totalItens, totalPaginas }
    });
  } catch (erro) {
    return res.status(500).json({ mensagem: "Erro ao listar pacientes.", erro: erro.message });
  }
}

export async function buscarPacientePorId(req, res) {
  try {
    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) {
      return res.status(404).json({ mensagem: "Paciente não encontrado." });
    }
    return res.status(200).json(paciente);
  } catch (erro) {
    return res.status(500).json({ mensagem: "Erro ao consultar paciente.", erro: erro.message });
  }
}

export async function criarPaciente(req, res) {
  try {
    const erros = await checarDuplicidade(req.body);
    if (Object.keys(erros).length > 0) {
      return res.status(409).json({
        mensagem: "Já existe um paciente cadastrado com os dados informados.",
        erros
      });
    }

    const paciente = await Paciente.create(req.body);
    return res.status(201).json(paciente);
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({ mensagem: "CPF ou e-mail já cadastrado." });
    }
    return res.status(500).json({ mensagem: "Erro ao cadastrar paciente.", erro: erro.message });
  }
}

export async function atualizarPaciente(req, res) {
  try {
    const { id } = req.params;
    const erros = await checarDuplicidade(req.body, id);
    if (Object.keys(erros).length > 0) {
      return res.status(409).json({
        mensagem: "Já existe outro paciente cadastrado com os dados informados.",
        erros
      });
    }

    const paciente = await Paciente.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true
    });
    if (!paciente) {
      return res.status(404).json({ mensagem: "Paciente não encontrado." });
    }

    return res.status(200).json(paciente);
  } catch (erro) {
    if (erro.code === 11000) {
      return res.status(409).json({ mensagem: "CPF ou e-mail já cadastrado." });
    }
    return res.status(500).json({ mensagem: "Erro ao atualizar paciente.", erro: erro.message });
  }
}

export async function excluirPaciente(req, res) {
  try {
    const paciente = await Paciente.findByIdAndDelete(req.params.id);
    if (!paciente) {
      return res.status(404).json({ mensagem: "Paciente não encontrado." });
    }
    return res.status(200).json({ mensagem: "Paciente excluído com sucesso.", paciente });
  } catch (erro) {
    return res.status(500).json({ mensagem: "Erro ao excluir paciente.", erro: erro.message });
  }
}
