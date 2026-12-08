import express from "express";
import {
    cadastrarUsuario,
    loginUsuario
} from "../controllers/authController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Autenticação
 *   description: Cadastro e login de usuários
 */

/**
 * @swagger
 * /api/auth/cadastro:
 *   post:
 *     summary: Cadastra um novo usuário
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nome
 *               - email
 *               - senha
 *             properties:
 *               nome:
 *                 type: string
 *                 example: João Silva
 *               email:
 *                 type: string
 *                 example: joao@email.com
 *               senha:
 *                 type: string
 *                 example: senha123
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *       400:
 *         description: Dados inválidos ou campos obrigatórios ausentes
 *       409:
 *         description: E-mail já cadastrado
 *       500:
 *         description: Erro interno
 */
router.post("/cadastro", cadastrarUsuario);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Realiza login de usuário
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - senha
 *             properties:
 *               email:
 *                 type: string
 *                 example: joao@email.com
 *               senha:
 *                 type: string
 *                 example: senha123
 *     responses:
 *       200:
 *         description: Login realizado com sucesso. Retorna o token de autenticação.
 *       400:
 *         description: E-mail ou senha não informados
 *       401:
 *         description: E-mail ou senha inválidos
 *       403:
 *         description: Usuário inativo
 *       500:
 *         description: Erro interno
 */
router.post("/login", loginUsuario);

export default router;
