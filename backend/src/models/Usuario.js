import mongoose from "mongoose";

const usuarioSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, "Informe o nome completo."],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Informe o e-mail."],
      unique: true,
      trim: true,
      lowercase: true
    },
    senha: {
      type: String,
      required: [true, "Informe a senha."],
      select: false
    },
    perfil: {
      type: String,
      enum: ["Administrador", "Recepcionista", "Dentista"],
      required: [true, "Informe o perfil."]
    },
    status: {
      type: String,
      enum: ["Ativo", "Inativo"],
      default: "Ativo"
    }
  },
  {
    timestamps: true
  }
);

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;