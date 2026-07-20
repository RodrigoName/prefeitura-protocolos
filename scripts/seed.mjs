// Script de seed: cria o banco (se necessário), um usuário administrador
// e alguns protocolos de exemplo, para que o projeto já nasça demonstrável.
//
// Uso: npm run seed

import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL,
    cargo TEXT NOT NULL DEFAULT 'Administrador',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS protocolos (
    id TEXT PRIMARY KEY,
    numero TEXT UNIQUE NOT NULL,
    tipo TEXT NOT NULL,
    categoria TEXT NOT NULL,
    assunto TEXT NOT NULL,
    descricao TEXT NOT NULL,
    endereco TEXT,
    nome_solicitante TEXT,
    email_solicitante TEXT,
    telefone_solicitante TEXT,
    anonimo INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'ABERTO',
    prioridade TEXT NOT NULL DEFAULT 'NORMAL',
    setor_responsavel TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS anexos (
    id TEXT PRIMARY KEY,
    protocolo_id TEXT NOT NULL REFERENCES protocolos(id) ON DELETE CASCADE,
    nome_arquivo TEXT NOT NULL,
    caminho_arquivo TEXT NOT NULL,
    tipo_arquivo TEXT,
    tamanho INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS historico_status (
    id TEXT PRIMARY KEY,
    protocolo_id TEXT NOT NULL REFERENCES protocolos(id) ON DELETE CASCADE,
    status_anterior TEXT,
    status_novo TEXT NOT NULL,
    observacao TEXT,
    responsavel TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function inserirHistorico(protocoloId, statusAnterior, statusNovo, observacao, responsavel, diasAtras) {
  db.prepare(
    `INSERT INTO historico_status (id, protocolo_id, status_anterior, status_novo, observacao, responsavel, created_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))`
  ).run(
    randomUUID(),
    protocoloId,
    statusAnterior,
    statusNovo,
    observacao,
    responsavel,
    `-${diasAtras} days`
  );
}

function criarProtocoloSeed({
  numero,
  tipo,
  categoria,
  assunto,
  descricao,
  endereco,
  status,
  prioridade,
  setor,
  nome,
  email,
  telefone,
  anonimo,
  diasAtras,
  eventos,
}) {
  const id = randomUUID();
  db.prepare(
    `INSERT OR IGNORE INTO protocolos
      (id, numero, tipo, categoria, assunto, descricao, endereco, nome_solicitante,
       email_solicitante, telefone_solicitante, anonimo, status, prioridade, setor_responsavel,
       created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))`
  ).run(
    id,
    numero,
    tipo,
    categoria,
    assunto,
    descricao,
    endereco ?? null,
    anonimo ? null : nome ?? null,
    anonimo ? null : email ?? null,
    anonimo ? null : telefone ?? null,
    anonimo ? 1 : 0,
    status,
    prioridade,
    setor ?? null,
    `-${diasAtras} days`,
    `-${Math.max(0, diasAtras - eventos.length)} days`
  );

  for (const evento of eventos) {
    inserirHistorico(
      id,
      evento.de,
      evento.para,
      evento.observacao,
      evento.responsavel,
      evento.diasAtras
    );
  }
}

async function main() {
  const emailAdmin = "admin@valeverde.gov.br";
  const jaExiste = db
    .prepare(`SELECT id FROM admins WHERE email = ?`)
    .get(emailAdmin);

  if (!jaExiste) {
    const hash = await bcrypt.hash("mudar123", 10);
    db.prepare(
      `INSERT INTO admins (id, nome, email, senha_hash, cargo) VALUES (?, ?, ?, ?, ?)`
    ).run(
      randomUUID(),
      "Ana Beatriz Costa",
      emailAdmin,
      hash,
      "Coordenadora de Ouvidoria"
    );
    console.log(`Administrador criado: ${emailAdmin} / mudar123`);
  } else {
    console.log("Administrador de demonstração já existe, mantido.");
  }

  const totalProtocolos = db
    .prepare(`SELECT COUNT(*) as total FROM protocolos`)
    .get().total;

  if (totalProtocolos === 0) {
    const ano = new Date().getFullYear();

    criarProtocoloSeed({
      numero: `${ano}.000001`,
      tipo: "Reclamação",
      categoria: "Infraestrutura e Vias Públicas",
      assunto: "Buraco na Rua das Palmeiras causando risco a motociclistas",
      descricao:
        "Há um buraco grande próximo ao número 450 da Rua das Palmeiras, sentido centro-bairro. Já houve quase acidentes no local durante a noite, pois a iluminação também é fraca.",
      endereco: "Rua das Palmeiras, 450 — Bairro Jardim das Acácias",
      status: "EM_ANDAMENTO",
      prioridade: "ALTA",
      setor: "Secretaria de Obras e Infraestrutura",
      nome: "Marcos Vinícius Andrade",
      email: "marcos.andrade@example.com",
      telefone: "(11) 98888-1234",
      anonimo: false,
      diasAtras: 12,
      eventos: [
        { de: null, para: "ABERTO", observacao: "Protocolo registrado pelo cidadão através do portal.", responsavel: "Sistema", diasAtras: 12 },
        { de: "ABERTO", para: "EM_ANALISE", observacao: "Solicitação encaminhada para avaliação técnica.", responsavel: "Ana Beatriz Costa", diasAtras: 10 },
        { de: "EM_ANALISE", para: "EM_ANDAMENTO", observacao: "Equipe de manutenção viária acionada. Previsão de reparo em até 5 dias úteis.", responsavel: "Ana Beatriz Costa", diasAtras: 7 },
      ],
    });

    criarProtocoloSeed({
      numero: `${ano}.000002`,
      tipo: "Denúncia",
      categoria: "Meio Ambiente",
      assunto: "Descarte irregular de entulho em área de preservação",
      descricao:
        "Caminhões têm despejado entulho de obra próximo à margem do Rio Vale Verde, na altura do km 3 da estrada municipal. A prática ocorre principalmente durante a madrugada.",
      endereco: "Estrada Municipal VV-070, km 3",
      status: "EM_ANALISE",
      prioridade: "URGENTE",
      setor: "Secretaria de Meio Ambiente",
      anonimo: true,
      diasAtras: 4,
      eventos: [
        { de: null, para: "ABERTO", observacao: "Protocolo registrado pelo cidadão através do portal.", responsavel: "Sistema", diasAtras: 4 },
        { de: "ABERTO", para: "EM_ANALISE", observacao: "Denúncia encaminhada à fiscalização ambiental para apuração.", responsavel: "Ana Beatriz Costa", diasAtras: 2 },
      ],
    });

    criarProtocoloSeed({
      numero: `${ano}.000003`,
      tipo: "Sugestão",
      categoria: "Cultura e Lazer",
      assunto: "Criação de feira de artesanato aos domingos na Praça Central",
      descricao:
        "Sugiro a criação de uma feira de artesanato e produtos locais aos domingos pela manhã na Praça Central, aproveitando o movimento da feira de orgânicos que já acontece no local.",
      status: "CONCLUIDO",
      prioridade: "NORMAL",
      setor: "Secretaria de Cultura e Esportes",
      nome: "Fernanda Lima Torres",
      email: "fernanda.torres@example.com",
      anonimo: false,
      diasAtras: 45,
      eventos: [
        { de: null, para: "ABERTO", observacao: "Protocolo registrado pelo cidadão através do portal.", responsavel: "Sistema", diasAtras: 45 },
        { de: "ABERTO", para: "EM_ANALISE", observacao: "Sugestão avaliada em conjunto com a associação de feirantes.", responsavel: "Ana Beatriz Costa", diasAtras: 38 },
        { de: "EM_ANALISE", para: "EM_ANDAMENTO", observacao: "Projeto piloto aprovado para os três próximos meses.", responsavel: "Ana Beatriz Costa", diasAtras: 30 },
        { de: "EM_ANDAMENTO", para: "CONCLUIDO", observacao: "Feira de artesanato inaugurada. Sugestão implementada com sucesso.", responsavel: "Ana Beatriz Costa", diasAtras: 15 },
      ],
    });

    criarProtocoloSeed({
      numero: `${ano}.000004`,
      tipo: "Pedido de Informação",
      categoria: "Tributos e Finanças",
      assunto: "Prazo para pagamento do IPTU com desconto à vista",
      descricao:
        "Gostaria de saber até qual data posso pagar o IPTU deste ano com o desconto para pagamento à vista, e se o carnê já foi enviado para os endereços cadastrados.",
      status: "INDEFERIDO",
      prioridade: "BAIXA",
      setor: "Secretaria da Fazenda",
      nome: "Carlos Eduardo Ferreira",
      email: "carlos.ferreira@example.com",
      telefone: "(11) 97777-4321",
      anonimo: false,
      diasAtras: 20,
      eventos: [
        { de: null, para: "ABERTO", observacao: "Protocolo registrado pelo cidadão através do portal.", responsavel: "Sistema", diasAtras: 20 },
        { de: "ABERTO", para: "EM_ANALISE", observacao: "Encaminhado à Secretaria da Fazenda.", responsavel: "Ana Beatriz Costa", diasAtras: 18 },
        { de: "EM_ANALISE", para: "INDEFERIDO", observacao: "Este canal atende apenas manifestações de ouvidoria. Para consultas de tributos, utilize o Portal do Contribuinte.", responsavel: "Ana Beatriz Costa", diasAtras: 17 },
      ],
    });

    criarProtocoloSeed({
      numero: `${ano}.000005`,
      tipo: "Elogio",
      categoria: "Saúde",
      assunto: "Atendimento exemplar na UBS do Bairro Esperança",
      descricao:
        "Quero registrar um elogio à equipe de enfermagem da UBS do Bairro Esperança pelo atendimento humanizado prestado à minha mãe durante consulta de rotina.",
      status: "ABERTO",
      prioridade: "NORMAL",
      nome: "Juliana Pereira Santos",
      email: "juliana.santos@example.com",
      anonimo: false,
      diasAtras: 1,
      eventos: [
        { de: null, para: "ABERTO", observacao: "Protocolo registrado pelo cidadão através do portal.", responsavel: "Sistema", diasAtras: 1 },
      ],
    });

    console.log("5 protocolos de exemplo criados.");
  } else {
    console.log("Já existem protocolos no banco, seed de exemplos ignorado.");
  }
}

main()
  .then(() => {
    console.log("Seed concluído.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Erro ao rodar seed:", err);
    process.exit(1);
  });
