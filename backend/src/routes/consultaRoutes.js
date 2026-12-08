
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
 *     tags: [Consultas]
 *     summary: Lista as consultas por ordem de data e hora
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [todos, agendada, concluida, cancelada]
 *         description: Use todos para listar sem filtro de status
 *       - in: query
 *         name: data
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtra pelo dia no fuso horário do servidor
 *       - in: query
 *         name: pacienteId
 *         schema:
 *           type: string
 *         description: ID do paciente
 *     responses:
 *       '200':
 *         description: Consultas listadas com sucesso
 *       '500':
 *         description: Erro ao listar consultas
 */
router.get("/", listarConsultas);

/**
 * @swagger
 * /api/consultas:
 *   post:
 *     tags: [Consultas]
 *     summary: Agenda uma consulta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [pacienteId, dataHora]
 *             properties:
 *               pacienteId:
 *                 type: string
 *                 description: ID retornado no cadastro do paciente
 *                 example: "674abc123456789012345678"
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *                 description: Informe uma data e hora futuras com fuso horário
 *                 example: "2027-01-15T14:00:00.000Z"
 *               observacao:
 *                 type: string
 *                 example: Avaliação odontológica
 *     responses:
 *       '201':
 *         description: Consulta cadastrada com o nome do paciente preenchido pelo backend
 *       '400':
 *         description: ID do paciente inválido, data ausente ou inválida, ou horário que já passou
 *       '404':
 *         description: Paciente não encontrado
 *       '409':
 *         description: Outra consulta não cancelada está a menos de 30 minutos do horário solicitado
 *       '500':
 *         description: Erro ao cadastrar consulta
 */
router.post("/", cadastrarConsulta);

/**
 * @swagger
 * /api/consultas/{id}:
 *   put:
 *     tags: [Consultas]
 *     summary: Edita uma consulta
 *     description: Envie apenas os campos que deseja alterar
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da consulta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               pacienteId:
 *                 type: string
 *                 description: ID do novo paciente, caso queira trocar o vínculo
 *               dataHora:
 *                 type: string
 *                 format: date-time
 *                 description: Informe uma data e hora futuras com fuso horário ao reagendar
 *               status:
 *                 type: string
 *                 enum: [agendada, concluida, cancelada]
 *               observacao:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Consulta atualizada com sucesso
 *       '400':
 *         description: Consulta cancelada, ID do novo paciente inválido, data inválida ou horário que já passou
 *       '404':
 *         description: Consulta ou novo paciente não encontrado
 *       '409':
 *         description: Outra consulta não cancelada está a menos de 30 minutos do horário solicitado
 *       '500':
 *         description: Erro ao editar consulta
 */
router.put("/:id", editarConsulta);

/**
 * @swagger
 * /api/consultas/{id}/cancelar:
 *   patch:
 *     tags: [Consultas]
 *     summary: Cancela uma consulta
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID da consulta
 *     responses:
 *       '200':
 *         description: Consulta atualizada para o status cancelada
 *       '400':
 *         description: A consulta já está cancelada
 *       '404':
 *         description: Consulta não encontrada
 *       '500':
 *         description: Erro ao cancelar consulta
 */
router.patch("/:id/cancelar", cancelarConsulta);

export default router;