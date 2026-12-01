import mongoose from "mongoose";

const pacienteSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, "Informe o nome completo."],
      trim: true
    },
    cpf: {
      type: String,
      required: [true, "Informe o CPF."],
      unique: true,
      trim: true
    },
    email: {
      type: String,
      required: [true, "Informe o e-mail."],
      unique: true,
      trim: true,
      lowercase: true
    },
    telefone: {
      type: String,
      required: [true, "Informe um telefone com DDD."],
      trim: true
    },
    dataNascimento: {
      type: String,
      required: [true, "Informe a data de nascimento."],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Paciente = mongoose.model("Paciente", pacienteSchema);

export default Paciente;
