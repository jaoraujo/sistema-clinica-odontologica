import { Router } from "express";
import {
  atualizarPaciente,
  buscarPacientePorId,
  criarPaciente,
  excluirPaciente,
  listarPacientes
} from "../controllers/pacienteController.js";
import {
  validarDadosPaciente,
  validarFiltrosPacientes,
  validarIdPaciente
} from "../middlewares/validarPaciente.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Pacientes
 *   description: Gerenciamento de pacientes
 *
 * components:
 *   schemas:
 *     Paciente:
 *       type: object
 *       required: [nome, cpf, email, telefone, dataNascimento]
 *       properties:
 *         nome:
 *           type: string
 *           example: Ana Beatriz Souza
 *         cpf:
 *           type: string
 *           example: 529.982.247-25
 *         email:
 *           type: string
 *           example: ana.souza@email.com
 *         telefone:
 *           type: string
 *           example: (83) 99812-3456
 *         dataNascimento:
 *           type: string
 *           example: 1992-04-18
 */

/**
 * @swagger
 * /pacientes:
 *   get:
 *     summary: Lista pacientes com filtros, ordenação e paginação
 *     tags: [Pacientes]
 *     parameters:
 *       - in: query
 *         name: busca
 *         schema: { type: string }
 *       - in: query
 *         name: faixa
 *         schema: { type: string, enum: [todas, 0-17, 18-39, 40-59, 60+] }
 *       - in: query
 *         name: ordem
 *         schema: { type: string, enum: [nome-asc, nome-desc, nasc-desc, nasc-asc] }
 *       - in: query
 *         name: pagina
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: porPagina
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Lista paginada de pacientes }
 *       400: { description: Parâmetros inválidos }
 */
router.get("/", validarFiltrosPacientes, listarPacientes);

/**
 * @swagger
 * /pacientes/{id}:
 *   get:
 *     summary: Consulta um paciente pelo ID
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Paciente encontrado }
 *       400: { description: ID inválido }
 *       404: { description: Paciente não encontrado }
 */
router.get("/:id", validarIdPaciente, buscarPacientePorId);

/**
 * @swagger
 * /pacientes:
 *   post:
 *     summary: Cadastra um novo paciente
 *     tags: [Pacientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Paciente' }
 *     responses:
 *       201: { description: Paciente cadastrado }
 *       400: { description: Dados inválidos }
 *       409: { description: CPF ou e-mail já cadastrado }
 */
router.post("/", validarDadosPaciente, criarPaciente);

/**
 * @swagger
 * /pacientes/{id}:
 *   put:
 *     summary: Atualiza os dados de um paciente
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Paciente' }
 *     responses:
 *       200: { description: Paciente atualizado }
 *       400: { description: ID ou dados inválidos }
 *       404: { description: Paciente não encontrado }
 *       409: { description: CPF ou e-mail já cadastrado }
 */
router.put("/:id", validarIdPaciente, validarDadosPaciente, atualizarPaciente);

/**
 * @swagger
 * /pacientes/{id}:
 *   delete:
 *     summary: Exclui um paciente pelo ID
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: Paciente excluído }
 *       400: { description: ID inválido }
 *       404: { description: Paciente não encontrado }
 */
router.delete("/:id", validarIdPaciente, excluirPaciente);

export default router;
