"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { adicionarAnexo, criarProtocolo } from "@/lib/protocolos";
import { salvarAnexos } from "@/lib/upload";
import { CATEGORIAS_PROTOCOLO, TIPOS_PROTOCOLO } from "@/lib/types";

const schema = z.object({
  tipo: z.enum(TIPOS_PROTOCOLO, { message: "Selecione o tipo de solicitação." }),
  categoria: z.enum(CATEGORIAS_PROTOCOLO, { message: "Selecione uma categoria." }),
  assunto: z
    .string()
    .min(5, "Informe um assunto com pelo menos 5 caracteres.")
    .max(200, "Assunto muito longo."),
  descricao: z
    .string()
    .min(20, "Descreva com mais detalhes (mínimo 20 caracteres).")
    .max(4000, "Descrição muito longa."),
  endereco: z.string().max(300).optional().or(z.literal("")),
  anonimo: z.string().optional(),
  nomeSolicitante: z.string().max(150).optional().or(z.literal("")),
  emailSolicitante: z
    .string()
    .email("E-mail inválido.")
    .optional()
    .or(z.literal("")),
  telefoneSolicitante: z.string().max(30).optional().or(z.literal("")),
});

export interface EstadoNovoProtocolo {
  erro?: string;
  camposInvalidos?: Record<string, string>;
}

export async function criarProtocoloAction(
  _estadoAnterior: EstadoNovoProtocolo,
  formData: FormData
): Promise<EstadoNovoProtocolo> {
  const dados = Object.fromEntries(
    Array.from(formData.entries()).filter(([, v]) => typeof v === "string")
  );
  const parsed = schema.safeParse(dados);

  if (!parsed.success) {
    const camposInvalidos: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      camposInvalidos[String(issue.path[0])] = issue.message;
    }
    return { erro: "Verifique os campos destacados abaixo.", camposInvalidos };
  }

  const anonimo = parsed.data.anonimo === "on";

  const protocolo = criarProtocolo({
    tipo: parsed.data.tipo,
    categoria: parsed.data.categoria,
    assunto: parsed.data.assunto,
    descricao: parsed.data.descricao,
    endereco: parsed.data.endereco || undefined,
    anonimo,
    nomeSolicitante: parsed.data.nomeSolicitante || undefined,
    emailSolicitante: parsed.data.emailSolicitante || undefined,
    telefoneSolicitante: parsed.data.telefoneSolicitante || undefined,
  });

  const arquivos = formData
    .getAll("anexos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (arquivos.length > 0) {
    const { salvos } = await salvarAnexos(protocolo.numero, arquivos);
    for (const arquivo of salvos) {
      adicionarAnexo(
        protocolo.id,
        arquivo.nomeOriginal,
        arquivo.caminhoPublico,
        arquivo.tipo,
        arquivo.tamanho
      );
    }
  }

  redirect(`/protocolo-registrado?numero=${protocolo.numero}`);
}
