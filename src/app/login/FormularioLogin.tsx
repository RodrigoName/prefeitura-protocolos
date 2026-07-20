"use client";

import { useActionState } from "react";
import { loginAction, type EstadoLogin } from "./actions";

const ESTADO_INICIAL: EstadoLogin = {};

export function FormularioLogin() {
  const [estado, formAction, pendente] = useActionState(
    loginAction,
    ESTADO_INICIAL
  );

  return (
    <form action={formAction} className="space-y-5">
      {estado.erro && (
        <div className="rounded-md border border-(--color-status-indeferido) bg-(--color-status-indeferido)/10 px-4 py-3 text-sm text-(--color-status-indeferido)">
          {estado.erro}
        </div>
      )}
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-(--color-ink)">
          E-mail
        </span>
        <input
          type="email"
          name="email"
          required
          autoComplete="username"
          className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm outline-none focus:border-(--color-institutional) focus:ring-2 focus:ring-(--color-institutional)/20"
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-(--color-ink)">
          Senha
        </span>
        <input
          type="password"
          name="senha"
          required
          autoComplete="current-password"
          className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm outline-none focus:border-(--color-institutional) focus:ring-2 focus:ring-(--color-institutional)/20"
        />
      </label>
      <button
        type="submit"
        disabled={pendente}
        className="w-full rounded-md bg-(--color-institutional) px-5 py-2.5 text-sm font-medium text-white transition hover:bg-(--color-institutional-light) disabled:opacity-60"
      >
        {pendente ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
