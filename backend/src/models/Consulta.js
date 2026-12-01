
import mongoose from "mongoose";

const consultaSchema = new mongoose.Schema(
    {
        pacienteId: {
            type: String,
            required: [true, "O paciente é obrigatório."]
        },

        pacienteNome: {
            type: String,
            required: [true, "O nome do paciente é obrigatório."]
        },

        dataHora: {
            type: Date,
            required: [true, "A data e o horário são obrigatórios."]
        },

        status: {
            type: String,
            enum: ["agendada", "concluida", "cancelada"],
            default: "agendada"
        },

        observacao: {
            type: String,
            default: "",
            trim: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Consulta", consultaSchema);
