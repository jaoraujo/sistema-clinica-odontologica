
import express from "express";

import {
    listarConsultas,
    cadastrarConsulta,
    editarConsulta,
    cancelarConsulta
} from "../controllers/consultaController.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Consultas
 *   description: Gerenciamento de consultas odontológicas
 */

/**
 * @swagger
 * /api/consultas:
 *   get:
 *     summary: Lista as consultas cadastradas
 *     tags: [Consultas]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [agendada, concluida, cancelada, todos]
 *         description: Filtra pelo status da consulta
 *       - in: query
 *         name: data
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtra pela data da consulta
 *       - in: query
 *         name: pacienteId
 *         schema:
 *           type: string
 *         description: Filtra pelo ID do paciente
 *     responses:
 *       200:
 *         description: Lista de consultas retornada com sucesso
 *       500:
 *         description: Erro ao listar consultas
 */
router.get("/", listarConsultas);

/**
 * @swagger
 * /api/consultas:
 *   post:
 *     summary: Cadastra uma nova consulta
 *     tags: [Consultas]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pacienteId
 *               - pacienteNome
 *               - dataHora
 *             properties:
 *               pacienteId:
 *                 type: string
 *                 example: "674abc123456789012345678"
 *               pacienteNome:
 *                 type: string
 *                 example: Maria Silva
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *                 example: "2027-01-15T14:00:00.000Z"
 *               observacao:
 *                 type: string
 *                 example: Avaliação odontológica
 *     responses:
 *       201:
 *         description: Consulta cadastrada com sucesso
 *       400:
 *         description: Dados obrigatórios ausentes ou data inválida
 *       409:
 *         description: Já existe uma consulta próxima desse horário
 *       500:
 *         description: Erro ao cadastrar consulta
 */
router.post("/", cadastrarConsulta);

/**
 * @swagger
 * /api/consultas/{id}:
 *   put:
 *     summary: Atualiza uma consulta
 *     tags: [Consultas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pacienteId:
 *                 type: string
 *               pacienteNome:
 *                 type: string
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *                 enum: [agendada, concluida, cancelada]
 *               observacao:
 *                 type: string
 *     responses:
 *       200:
 *         description: Consulta atualizada com sucesso
 *       400:
 *         description: Data inválida ou consulta cancelada
 *       404:
 *         description: Consulta não encontrada
 *       409:
 *         description: Conflito de horário
 *       500:
 *         description: Erro ao editar consulta
 */
router.put("/:id", editarConsulta);

/**
 * @swagger
 * /api/consultas/{id}/cancelar:
 *   patch:
 *     summary: Cancela uma consulta
 *     tags: [Consultas]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Consulta cancelada com sucesso
 *       400:
 *         description: Consulta já cancelada
 *       404:
 *         description: Consulta não encontrada
 *       500:
 *         description: Erro ao cancelar consulta
 */
router.patch("/:id/cancelar", cancelarConsulta);

export default router;
