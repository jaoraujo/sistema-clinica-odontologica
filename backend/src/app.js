import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./docs/swagger.js";
import express from "express";
import consultaRoutes from "./routes/consultaRoutes.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas de consultas
app.use("/api/consultas", consultaRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "API da Clínica Odontológica funcionando!"
    });
});

export default app;