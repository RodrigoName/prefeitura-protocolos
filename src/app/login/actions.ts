"use server";

import { redirect } from "next/navigation";
import { buscarAdminPorEmail } from "@/lib/admins";
import { criarSessao, verificarSenha } from "@/lib/auth";

export interface EstadoLogin {
  erro?: string;
}

export async function loginAction(
  _estadoAnterior: EstadoLogin,
  formData: FormData
): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!email || !senha) {
    return { erro: "Informe e-mail e senha." };
  }

  const admin = buscarAdminPorEmail(email);
  if (!admin) {
    return { erro: "Credenciais inválidas." };
  }

  const senhaValida = await verificarSenha(senha, admin.senha_hash);
  if (!senhaValida) {
    return { erro: "Credenciais inválidas." };
  }

  await criarSessao({
    sub: admin.id,
    nome: admin.nome,
    email: admin.email,
    cargo: admin.cargo,
  });

  redirect("/admin");
}
