import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./docs/swagger.js";
import express from "express";
import pacienteRoutes from "./routes/pacienteRoutes.js";
import consultaRoutes from "./routes/consultaRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/pacientes", pacienteRoutes);

app.use("/api/consultas", consultaRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/usuarios", usuarioRoutes);

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            mensagem: "JSON inválido no corpo da requisição."
        });
    }

    return next(err);
});

app.get("/", (req, res) => {
    res.status(200).json({
        mensagem: "API da Clínica Odontológica funcionando!"
    });
});

export default app;
