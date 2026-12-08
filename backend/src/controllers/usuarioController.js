import bcrypt from "bcryptjs";
import Usuario from "../models/Usuario.js";

export const listarUsuarios = async (req, res) => {
    try {
        const { busca, perfil, status } = req.query;

        const pagina = Math.max(1, parseInt(req.query.pagina) || 1);
        const limite = Math.min(100, Math.max(1, parseInt(req.query.limite) || 5));

        const filtro = {};

        if (busca) {
            filtro.$or = [
                { nome: { $regex: busca, $options: "i" } },
                { email: { $regex: busca, $options: "i" } }
            ];
        }

        if (perfil) filtro.perfil = perfil;
        if (status) filtro.status = status;

        const total = await Usuario.countDocuments(filtro);

        const usuarios = await Usuario.find(filtro)
            .sort({ nome: 1 })
            .skip((pagina - 1) * limite)
            .limit(limite);

        return res.status(200).json({
            usuarios,
            total,
            pagina,
            limite,
            totalPaginas: Math.ceil(total / limite)
        });
    } catch (erro) {
        console.error("Erro ao listar usuários:", erro);

        return res.status(500).json({
            mensagem: "Erro ao listar usuários."
        });
    }
};

export const buscarUsuarioPorId = async (req, res) => {
    try {
        const usuario = await Usuario.findById(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        return res.status(200).json({ usuario });
    } catch (erro) {
        return res.status(400).json({
            mensagem: "ID de usuário inválido."
        });
    }
};

export const criarUsuario = async (req, res) => {
    try {
        const { nome, email, senha, perfil, status } = req.body;

        if (!nome || !email || !senha || !perfil) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos obrigatórios."
            });
        }

        if (nome.trim().length < 3) {
            return res.status(400).json({
                mensagem: "O nome deve ter pelo menos 3 caracteres."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                mensagem: "Informe um e-mail válido."
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                mensagem: "A senha deve ter pelo menos 6 caracteres."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const existente = await Usuario.findOne({ email: emailNormalizado });

        if (existente) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        const senhaCriptografada = await bcrypt.hash(senha, 10);

        const usuario = await Usuario.create({
            nome: nome.trim(),
            email: emailNormalizado,
            senha: senhaCriptografada,
            perfil,
            status: status || "Ativo"
        });

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso.",
            usuario: {
                id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil,
                status: usuario.status
            }
        });
    } catch (erro) {
        if (erro.code === 11000) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        if (erro.name === "ValidationError") {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        console.error("Erro ao cadastrar usuário:", erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar usuário."
        });
    }
};

export const atualizarUsuario = async (req, res) => {
    try {
        const { nome, email, senha, perfil, status } = req.body;

        const usuario = await Usuario.findById(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        if (nome !== undefined) {
            if (nome.trim().length < 3) {
                return res.status(400).json({
                    mensagem: "O nome deve ter pelo menos 3 caracteres."
                });
            }

            usuario.nome = nome.trim();
        }

        if (email !== undefined) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return res.status(400).json({
                    mensagem: "Informe um e-mail válido."
                });
            }

            usuario.email = email.trim().toLowerCase();
        }

        if (senha) {
            if (senha.length < 6) {
                return res.status(400).json({
                    mensagem: "A senha deve ter pelo menos 6 caracteres."
                });
            }

            usuario.senha = await bcrypt.hash(senha, 10);
        }

        if (perfil !== undefined) usuario.perfil = perfil;
        if (status !== undefined) usuario.status = status;

        await usuario.save();

        return res.status(200).json({
            mensagem: "Usuário atualizado com sucesso.",
            usuario: {
                id: usuario._id,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil,
                status: usuario.status
            }
        });
    } catch (erro) {
        if (erro.code === 11000) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        if (erro.name === "ValidationError") {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        console.error("Erro ao atualizar usuário:", erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar usuário."
        });
    }
};

export const excluirUsuario = async (req, res) => {
    try {
        if (req.params.id === req.usuario.id.toString()) {
            return res.status(400).json({
                mensagem: "Você não pode excluir sua própria conta."
            });
        }

        const usuario = await Usuario.findByIdAndDelete(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: "Usuário não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Usuário excluído com sucesso."
        });
    } catch (erro) {
        return res.status(400).json({
            mensagem: "Não foi possível excluir o usuário."
        });
    }
};
