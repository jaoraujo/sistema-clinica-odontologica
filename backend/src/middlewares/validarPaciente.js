import mongoose from "mongoose";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const DATA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const FAIXAS_VALIDAS = ["todas", "0-17", "18-39", "40-59", "60+"];
const ORDENS_VALIDAS = ["nome-asc", "nome-desc", "nasc-desc", "nasc-asc"];

function somenteDigitos(valor) {
  return String(valor || "").replace(/\D/g, "");
}

export function validarCpf(valor) {
  const digitos = somenteDigitos(valor);
  if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) {
    return false;
  }

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(digitos[i]) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(digitos[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(digitos[i]) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  return resto === Number(digitos[10]);
}

export function formatarCpf(valor) {
  const d = somenteDigitos(valor);
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9, 11)}`;
}

export function formatarTelefone(valor) {
  const d = somenteDigitos(valor);
  if (d.length === 10) {
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  }
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function obterDataHojeIso() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataCalendarioValida(iso) {
  if (!DATA_ISO_REGEX.test(iso)) return false;
  const [ano, mes, dia] = iso.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

export function validarIdPaciente(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ mensagem: "ID de paciente inválido." });
  }
  return next();
}

export function validarDadosPaciente(req, res, next) {
  const body = req.body || {};
  const erros = {};

  const nome = typeof body.nome === "string" ? body.nome.trim() : "";
  const cpf = typeof body.cpf === "string" ? body.cpf.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const telefone = typeof body.telefone === "string" ? body.telefone.trim() : "";
  const dataNascimento =
    typeof body.dataNascimento === "string" ? body.dataNascimento.trim() : "";

  if (!nome) {
    erros.nome = "Informe o nome completo.";
  }

  const cpfDigitos = somenteDigitos(cpf);
  if (!cpfDigitos) {
    erros.cpf = "Informe o CPF.";
  } else if (!validarCpf(cpfDigitos)) {
    erros.cpf = "Informe um CPF válido.";
  }

  if (!email) {
    erros.email = "Informe o e-mail.";
  } else if (!EMAIL_REGEX.test(email)) {
    erros.email = "Informe um e-mail válido.";
  }

  const telefoneDigitos = somenteDigitos(telefone);
  if (telefoneDigitos.length < 10 || telefoneDigitos.length > 11) {
    erros.telefone = "Informe um telefone com DDD.";
  }

  if (!dataNascimento) {
    erros.dataNascimento = "Informe a data de nascimento.";
  } else if (!dataCalendarioValida(dataNascimento)) {
    erros.dataNascimento = "Informe uma data de nascimento válida (AAAA-MM-DD).";
  } else if (dataNascimento > obterDataHojeIso()) {
    erros.dataNascimento = "A data não pode ser futura.";
  }

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      mensagem: "Dados inválidos.",
      erros
    });
  }

  req.body = {
    nome,
    cpf: formatarCpf(cpfDigitos),
    email: email.toLowerCase(),
    telefone: formatarTelefone(telefoneDigitos),
    dataNascimento
  };

  return next();
}

export function validarFiltrosPacientes(req, res, next) {
  const { faixa, ordem, pagina, porPagina } = req.query;
  const erros = {};

  if (faixa !== undefined && faixa !== "" && !FAIXAS_VALIDAS.includes(faixa)) {
    erros.faixa = `Faixa etária inválida. Use: ${FAIXAS_VALIDAS.join(", ")}.`;
  }

  if (ordem !== undefined && ordem !== "" && !ORDENS_VALIDAS.includes(ordem)) {
    erros.ordem = `Ordenação inválida. Use: ${ORDENS_VALIDAS.join(", ")}.`;
  }

  if (pagina !== undefined && pagina !== "") {
    const num = Number(pagina);
    if (!Number.isInteger(num) || num < 1) {
      erros.pagina = "A página deve ser um número inteiro maior ou igual a 1.";
    }
  }

  if (porPagina !== undefined && porPagina !== "") {
    const num = Number(porPagina);
    if (!Number.isInteger(num) || num < 1 || num > 100) {
      erros.porPagina = "porPagina deve ser um número inteiro entre 1 e 100.";
    }
  }

  if (Object.keys(erros).length > 0) {
    return res.status(400).json({
      mensagem: "Parâmetros de consulta inválidos.",
      erros
    });
  }

  return next();
}
