import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { sanitizarNomeArquivo } from "./utils";

const TAMANHO_MAXIMO = 10 * 1024 * 1024; // 10 MB por arquivo
const EXTENSOES_PERMITIDAS = [
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".doc",
  ".docx",
];

export interface ArquivoSalvo {
  nomeOriginal: string;
  caminhoPublico: string;
  tipo: string;
  tamanho: number;
}

export async function salvarAnexos(
  numeroProtocolo: string,
  arquivos: File[]
): Promise<{ salvos: ArquivoSalvo[]; erros: string[] }> {
  const salvos: ArquivoSalvo[] = [];
  const erros: string[] = [];

  const pastaAbsoluta = path.join(
    process.cwd(),
    "uploads",
    numeroProtocolo
  );
  await fs.mkdir(pastaAbsoluta, { recursive: true });

  for (const arquivo of arquivos) {
    if (!arquivo || arquivo.size === 0) continue;

    const extensao = path.extname(arquivo.name).toLowerCase();
    if (!EXTENSOES_PERMITIDAS.includes(extensao)) {
      erros.push(`${arquivo.name}: tipo de arquivo não permitido.`);
      continue;
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
      erros.push(`${arquivo.name}: excede o tamanho máximo de 10 MB.`);
      continue;
    }

    const nomeSeguro = `${randomUUID().slice(0, 8)}-${sanitizarNomeArquivo(
      arquivo.name
    )}`;
    const destinoAbsoluto = path.join(pastaAbsoluta, nomeSeguro);
    const buffer = Buffer.from(await arquivo.arrayBuffer());
    await fs.writeFile(destinoAbsoluto, buffer);

    salvos.push({
      nomeOriginal: arquivo.name,
      // Servido dinamicamente pelo route handler em src/app/anexos —
      // NÃO fica em /public, pois o Next.js não serve arquivos criados
      // em /public após o build em produção (next build && next start).
      caminhoPublico: `/anexos/${numeroProtocolo}/${nomeSeguro}`,
      tipo: arquivo.type || extensao,
      tamanho: arquivo.size,
    });
  }

  return { salvos, erros };
}
