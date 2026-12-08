import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

export const autenticar = async (req, res, next) => {
  try {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
      return res.status(401).json({
        mensagem: "Acesso não autorizado. Token não informado."
      });
    }

    const token = cabecalho.split(" ")[1];

    const dadosToken = jwt.verify(token, process.env.JWT_SECRET);

    const usuario = await Usuario.findById(dadosToken.id);

    if (!usuario || usuario.status !== "Ativo") {
      return res.status(401).json({
        mensagem: "Usuário não encontrado ou inativo."
      });
    }

    req.usuario = {
      id: usuario._id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil
    };

    next();
  } catch (erro) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado."
    });
  }
};

export const autorizar = (...perfisPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        mensagem: "Usuário não autenticado."
      });
    }

    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return res.status(403).json({
        mensagem: "Você não tem permissão para acessar este recurso."
      });
    }

    next();
  };
};
