import express from "express";

import {
    listarConsultas,
    cadastrarConsulta,
    editarConsulta,
    cancelarConsulta
} from "../controllers/consultaController.js";

const router = express.Router();


router.get("/", listarConsultas);

router.post("/", cadastrarConsulta);

router.put("/:id", editarConsulta);

router.patch("/:id/cancelar", cancelarConsulta);

export default router;
