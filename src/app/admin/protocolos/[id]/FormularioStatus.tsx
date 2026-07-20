"use client";

import { useActionState } from "react";
import { atualizarStatusAction, type EstadoAtualizacao } from "./actions";
import { STATUS_LABEL, type StatusProtocolo } from "@/lib/types";

const ESTADO_INICIAL: EstadoAtualizacao = {};

export function FormularioStatus({
  protocoloId,
  transicoesValidas,
}: {
  protocoloId: string;
  transicoesValidas: StatusProtocolo[];
}) {
  const [estado, formAction, pendente] = useActionState(
    atualizarStatusAction,
    ESTADO_INICIAL
  );

  if (transicoesValidas.length === 0) {
    return (
      <p className="text-sm text-(--color-ink-soft)">
        Este protocolo está em um status final e não admite novas transições.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="protocoloId" value={protocoloId} />

      {estado.erro && (
        <div className="rounded-md border border-(--color-status-indeferido) bg-(--color-status-indeferido)/10 px-3 py-2 text-sm text-(--color-status-indeferido)">
          {estado.erro}
        </div>
      )}
      {estado.sucesso && (
        <div className="rounded-md border border-(--color-status-concluido) bg-(--color-status-concluido)/10 px-3 py-2 text-sm text-(--color-status-concluido)">
          Status atualizado com sucesso.
        </div>
      )}

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-(--color-ink)">
          Novo status
        </span>
        <select
          name="novoStatus"
          required
          className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
        >
          <option value="">Selecione</option>
          {transicoesValidas.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-(--color-ink)">
          Observação (visível ao cidadão)
        </span>
        <textarea
          name="observacao"
          rows={3}
          placeholder="Ex.: equipe da manutenção viária foi acionada, previsão de execução em 5 dias úteis."
          className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
        />
      </label>

      <button
        type="submit"
        disabled={pendente}
        className="w-full rounded-md bg-(--color-institutional) px-4 py-2 text-sm font-medium text-white transition hover:bg-(--color-institutional-light) disabled:opacity-60"
      >
        {pendente ? "Atualizando..." : "Atualizar status"}
      </button>
    </form>
  );
}
