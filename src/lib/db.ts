import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

declare global {
  var __protocolosDb: DatabaseSync | undefined;
}

function createDb(): DatabaseSync {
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

    CREATE INDEX IF NOT EXISTS idx_protocolos_numero ON protocolos(numero);
    CREATE INDEX IF NOT EXISTS idx_protocolos_status ON protocolos(status);
    CREATE INDEX IF NOT EXISTS idx_anexos_protocolo ON anexos(protocolo_id);
    CREATE INDEX IF NOT EXISTS idx_historico_protocolo ON historico_status(protocolo_id);
  `);

  return db;
}

export function getDb(): DatabaseSync {
  if (!global.__protocolosDb) {
    global.__protocolosDb = createDb();
  }
  return global.__protocolosDb;
}
