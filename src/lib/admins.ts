import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import type { Admin } from "./types";

export function buscarAdminPorEmail(email: string): Admin | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM admins WHERE email = ?`).get(
    email.trim().toLowerCase()
  ) as unknown as Admin | undefined;
}

export function criarAdmin(
  nome: string,
  email: string,
  senhaHash: string,
  cargo = "Administrador"
): Admin {
  const db = getDb();
  const id = randomUUID();
  db.prepare(
    `INSERT INTO admins (id, nome, email, senha_hash, cargo) VALUES (?, ?, ?, ?, ?)`
  ).run(id, nome, email.trim().toLowerCase(), senhaHash, cargo);
  return buscarAdminPorEmail(email)!;
}

export function contarAdmins(): number {
  const db = getDb();
  return (
    db.prepare(`SELECT COUNT(*) as total FROM admins`).get() as unknown as {
      total: number;
    }
  ).total;
}
