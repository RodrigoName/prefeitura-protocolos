"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { obterSessao } from "@/lib/auth";
import {
  atualizarStatus,
  buscarPorId,
  definirPrioridadeESetor,
} from "@/lib/protocolos";
import { FLUXO_STATUS, type StatusProtocolo } from "@/lib/types";

export interface EstadoAtualizacao {
  erro?: string;
  sucesso?: boolean;
}

const schema = z.object({
  protocoloId: z.string().min(1),
  novoStatus: z.enum([
    "ABERTO",
    "EM_ANALISE",
    "EM_ANDAMENTO",
    "CONCLUIDO",
    "INDEFERIDO",
    "ARQUIVADO",
  ]),
  observacao: z.string().max(2000).optional().or(z.literal("")),
});

export async function atualizarStatusAction(
  _estadoAnterior: EstadoAtualizacao,
  formData: FormData
): Promise<EstadoAtualizacao> {
  const sessao = await obterSessao();
  if (!sessao) return { erro: "Sessão expirada. Faça login novamente." };

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { erro: "Dados inválidos." };
  }

  const protocolo = buscarPorId(parsed.data.protocoloId);
  if (!protocolo) return { erro: "Protocolo não encontrado." };

  const transicoesValidas = FLUXO_STATUS[protocolo.status as StatusProtocolo];
  const novoStatus = parsed.data.novoStatus as StatusProtocolo;
  if (!transicoesValidas.includes(novoStatus)) {
    return {
      erro: `Não é possível mover de "${protocolo.status}" para "${novoStatus}" diretamente.`,
    };
  }

  atualizarStatus(
    protocolo.id,
    novoStatus,
    parsed.data.observacao || undefined,
    sessao.nome
  );

  revalidatePath(`/admin/protocolos/${protocolo.id}`);
  revalidatePath("/admin/protocolos");
  revalidatePath("/admin");
  revalidatePath("/");

  return { sucesso: true };
}

const schemaPrioridade = z.object({
  protocoloId: z.string().min(1),
  prioridade: z.enum(["BAIXA", "NORMAL", "ALTA", "URGENTE"]),
  setor: z.string().max(150).optional().or(z.literal("")),
});

export async function definirPrioridadeAction(formData: FormData) {
  const sessao = await obterSessao();
  if (!sessao) return;

  const parsed = schemaPrioridade.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return;

  definirPrioridadeESetor(
    parsed.data.protocoloId,
    parsed.data.prioridade,
    parsed.data.setor || null
  );

  revalidatePath(`/admin/protocolos/${parsed.data.protocoloId}`);
}
