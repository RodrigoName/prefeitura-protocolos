export type StatusProtocolo =
  | "ABERTO"
  | "EM_ANALISE"
  | "EM_ANDAMENTO"
  | "CONCLUIDO"
  | "INDEFERIDO"
  | "ARQUIVADO";

export type Prioridade = "BAIXA" | "NORMAL" | "ALTA" | "URGENTE";

export interface Protocolo {
  id: string;
  numero: string;
  tipo: string;
  categoria: string;
  assunto: string;
  descricao: string;
  endereco: string | null;
  nome_solicitante: string | null;
  email_solicitante: string | null;
  telefone_solicitante: string | null;
  anonimo: number;
  status: StatusProtocolo;
  prioridade: Prioridade;
  setor_responsavel: string | null;
  created_at: string;
  updated_at: string;
}

export interface Anexo {
  id: string;
  protocolo_id: string;
  nome_arquivo: string;
  caminho_arquivo: string;
  tipo_arquivo: string | null;
  tamanho: number | null;
  created_at: string;
}

export interface HistoricoStatus {
  id: string;
  protocolo_id: string;
  status_anterior: string | null;
  status_novo: string;
  observacao: string | null;
  responsavel: string | null;
  created_at: string;
}

export interface Admin {
  id: string;
  nome: string;
  email: string;
  senha_hash: string;
  cargo: string;
  created_at: string;
}

// Fluxo de trabalho: cada status só pode avançar para os status listados abaixo.
export const FLUXO_STATUS: Record<StatusProtocolo, StatusProtocolo[]> = {
  ABERTO: ["EM_ANALISE", "ARQUIVADO"],
  EM_ANALISE: ["EM_ANDAMENTO", "INDEFERIDO", "ARQUIVADO"],
  EM_ANDAMENTO: ["CONCLUIDO", "INDEFERIDO", "ARQUIVADO"],
  CONCLUIDO: ["ARQUIVADO"],
  INDEFERIDO: ["ARQUIVADO"],
  ARQUIVADO: [],
};

export const STATUS_LABEL: Record<StatusProtocolo, string> = {
  ABERTO: "Aberto",
  EM_ANALISE: "Em análise",
  EM_ANDAMENTO: "Em andamento",
  CONCLUIDO: "Concluído",
  INDEFERIDO: "Indeferido",
  ARQUIVADO: "Arquivado",
};

export const STATUS_COLOR: Record<StatusProtocolo, string> = {
  ABERTO: "var(--color-status-aberto)",
  EM_ANALISE: "var(--color-status-analise)",
  EM_ANDAMENTO: "var(--color-status-andamento)",
  CONCLUIDO: "var(--color-status-concluido)",
  INDEFERIDO: "var(--color-status-indeferido)",
  ARQUIVADO: "var(--color-status-arquivado)",
};

export const STATUS_DESCRICAO: Record<StatusProtocolo, string> = {
  ABERTO: "Protocolo recebido e aguardando triagem inicial.",
  EM_ANALISE: "A equipe responsável está avaliando a solicitação.",
  EM_ANDAMENTO: "A demanda foi encaminhada ao setor e está sendo executada.",
  CONCLUIDO: "A solicitação foi atendida e o caso está encerrado.",
  INDEFERIDO: "A solicitação não pôde ser atendida. Veja a justificativa no histórico.",
  ARQUIVADO: "Protocolo arquivado e mantido apenas para consulta histórica.",
};

export const TIPOS_PROTOCOLO = [
  "Reclamação",
  "Denúncia",
  "Sugestão",
  "Elogio",
  "Solicitação de Serviço",
  "Pedido de Informação",
] as const;

export const CATEGORIAS_PROTOCOLO = [
  "Saúde",
  "Educação",
  "Infraestrutura e Vias Públicas",
  "Meio Ambiente",
  "Assistência Social",
  "Segurança Pública",
  "Transporte e Mobilidade",
  "Cultura e Lazer",
  "Tributos e Finanças",
  "Outros",
] as const;

export const PRIORIDADE_LABEL: Record<Prioridade, string> = {
  BAIXA: "Baixa",
  NORMAL: "Normal",
  ALTA: "Alta",
  URGENTE: "Urgente",
};

export const SETORES = [
  "Secretaria de Saúde",
  "Secretaria de Educação",
  "Secretaria de Obras e Infraestrutura",
  "Secretaria de Meio Ambiente",
  "Secretaria de Assistência Social",
  "Guarda Municipal",
  "Secretaria de Transportes",
  "Secretaria de Cultura e Esportes",
  "Secretaria da Fazenda",
  "Gabinete do Prefeito",
] as const;
