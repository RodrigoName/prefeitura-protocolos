import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import type {
  Anexo,
  HistoricoStatus,
  Prioridade,
  Protocolo,
  StatusProtocolo,
} from "./types";

export interface NovoProtocoloInput {
  tipo: string;
  categoria: string;
  assunto: string;
  descricao: string;
  endereco?: string;
  anonimo: boolean;
  nomeSolicitante?: string;
  emailSolicitante?: string;
  telefoneSolicitante?: string;
}

/** Gera um número de protocolo no padrão ANO.SEQUENCIAL, ex: 2026.000042 */
export function gerarNumeroProtocolo(): string {
  const db = getDb();
  const ano = new Date().getFullYear();
  const row = db
    .prepare(`SELECT COUNT(*) as total FROM protocolos WHERE numero LIKE ?`)
    .get(`${ano}.%`) as unknown as { total: number };
  const proximo = row.total + 1;
  return `${ano}.${String(proximo).padStart(6, "0")}`;
}

export function criarProtocolo(input: NovoProtocoloInput): Protocolo {
  const db = getDb();
  const id = randomUUID();
  const numero = gerarNumeroProtocolo();

  db.prepare(
    `INSERT INTO protocolos
      (id, numero, tipo, categoria, assunto, descricao, endereco,
       nome_solicitante, email_solicitante, telefone_solicitante, anonimo, status, prioridade)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ABERTO', 'NORMAL')`
  ).run(
    id,
    numero,
    input.tipo,
    input.categoria,
    input.assunto,
    input.descricao,
    input.endereco ?? null,
    input.anonimo ? null : input.nomeSolicitante ?? null,
    input.anonimo ? null : input.emailSolicitante ?? null,
    input.anonimo ? null : input.telefoneSolicitante ?? null,
    input.anonimo ? 1 : 0
  );

  db.prepare(
    `INSERT INTO historico_status (id, protocolo_id, status_anterior, status_novo, observacao, responsavel)
     VALUES (?, ?, NULL, 'ABERTO', 'Protocolo registrado pelo cidadão através do portal.', 'Sistema')`
  ).run(randomUUID(), id);

  return buscarPorId(id)!;
}

export function buscarPorId(id: string): Protocolo | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM protocolos WHERE id = ?`).get(id) as
    | unknown as Protocolo
    | undefined;
}

export function buscarPorNumero(numero: string): Protocolo | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM protocolos WHERE numero = ?`).get(
    numero.trim()
  ) as unknown as Protocolo | undefined;
}

export interface FiltrosListagem {
  status?: string;
  tipo?: string;
  categoria?: string;
  busca?: string;
  limite?: number;
  offset?: number;
}

export function listarProtocolos(filtros: FiltrosListagem = {}): {
  itens: Protocolo[];
  total: number;
} {
  const db = getDb();
  const condicoes: string[] = [];
  const params: (string | number)[] = [];

  if (filtros.status) {
    condicoes.push("status = ?");
    params.push(filtros.status);
  }
  if (filtros.tipo) {
    condicoes.push("tipo = ?");
    params.push(filtros.tipo);
  }
  if (filtros.categoria) {
    condicoes.push("categoria = ?");
    params.push(filtros.categoria);
  }
  if (filtros.busca) {
    condicoes.push("(numero LIKE ? OR assunto LIKE ? OR descricao LIKE ?)");
    const termo = `%${filtros.busca}%`;
    params.push(termo, termo, termo);
  }

  const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";
  const total = (
    db.prepare(`SELECT COUNT(*) as total FROM protocolos ${where}`).get(
      ...params
    ) as unknown as { total: number }
  ).total;

  const limite = filtros.limite ?? 20;
  const offset = filtros.offset ?? 0;

  const itens = db
    .prepare(
      `SELECT * FROM protocolos ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limite, offset) as unknown as Protocolo[];

  return { itens, total };
}

export function atualizarStatus(
  protocoloId: string,
  novoStatus: StatusProtocolo,
  observacao: string | undefined,
  responsavel: string
): void {
  const db = getDb();
  const atual = buscarPorId(protocoloId);
  if (!atual) throw new Error("Protocolo não encontrado.");

  db.prepare(
    `UPDATE protocolos SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(novoStatus, protocoloId);

  db.prepare(
    `INSERT INTO historico_status (id, protocolo_id, status_anterior, status_novo, observacao, responsavel)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    randomUUID(),
    protocoloId,
    atual.status,
    novoStatus,
    observacao ?? null,
    responsavel
  );
}

export function definirPrioridadeESetor(
  protocoloId: string,
  prioridade: Prioridade,
  setor: string | null
): void {
  const db = getDb();
  db.prepare(
    `UPDATE protocolos SET prioridade = ?, setor_responsavel = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(prioridade, setor, protocoloId);
}

export function adicionarAnexo(
  protocoloId: string,
  nomeArquivo: string,
  caminhoArquivo: string,
  tipoArquivo: string,
  tamanho: number
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO anexos (id, protocolo_id, nome_arquivo, caminho_arquivo, tipo_arquivo, tamanho)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(randomUUID(), protocoloId, nomeArquivo, caminhoArquivo, tipoArquivo, tamanho);
}

export function listarAnexos(protocoloId: string): Anexo[] {
  const db = getDb();
  return db
    .prepare(`SELECT * FROM anexos WHERE protocolo_id = ? ORDER BY created_at ASC`)
    .all(protocoloId) as unknown as Anexo[];
}

export function listarHistorico(protocoloId: string): HistoricoStatus[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM historico_status WHERE protocolo_id = ? ORDER BY created_at ASC`
    )
    .all(protocoloId) as unknown as HistoricoStatus[];
}

export interface Estatisticas {
  total: number;
  porStatus: Record<string, number>;
  porTipo: Record<string, number>;
  porCategoria: Record<string, number>;
  abertosUltimos30Dias: number;
  concluidosUltimos30Dias: number;
}

export function obterEstatisticas(): Estatisticas {
  const db = getDb();
  const total = (
    db.prepare(`SELECT COUNT(*) as total FROM protocolos`).get() as unknown as {
      total: number;
    }
  ).total;

  const porStatusRows = db
    .prepare(`SELECT status, COUNT(*) as total FROM protocolos GROUP BY status`)
    .all() as unknown as { status: string; total: number }[];
  const porTipoRows = db
    .prepare(`SELECT tipo, COUNT(*) as total FROM protocolos GROUP BY tipo`)
    .all() as unknown as { tipo: string; total: number }[];
  const porCategoriaRows = db
    .prepare(`SELECT categoria, COUNT(*) as total FROM protocolos GROUP BY categoria`)
    .all() as unknown as { categoria: string; total: number }[];

  const abertosUltimos30Dias = (
    db
      .prepare(
        `SELECT COUNT(*) as total FROM protocolos WHERE created_at >= datetime('now', '-30 days')`
      )
      .get() as unknown as { total: number }
  ).total;

  const concluidosUltimos30Dias = (
    db
      .prepare(
        `SELECT COUNT(*) as total FROM protocolos WHERE status = 'CONCLUIDO' AND updated_at >= datetime('now', '-30 days')`
      )
      .get() as unknown as { total: number }
  ).total;

  return {
    total,
    porStatus: Object.fromEntries(porStatusRows.map((r) => [r.status, r.total])),
    porTipo: Object.fromEntries(porTipoRows.map((r) => [r.tipo, r.total])),
    porCategoria: Object.fromEntries(
      porCategoriaRows.map((r) => [r.categoria, r.total])
    ),
    abertosUltimos30Dias,
    concluidosUltimos30Dias,
  };
}
