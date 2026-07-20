import Link from "next/link";
import { listarProtocolos, obterEstatisticas } from "@/lib/protocolos";
import { StatusBadge } from "@/components/StatusBadge";
import { SeloProtocolo } from "@/components/SeloProtocolo";
import { formatarData } from "@/lib/utils";
import { STATUS_COLOR, STATUS_LABEL, type StatusProtocolo } from "@/lib/types";

export default function AdminDashboardPage() {
  const stats = obterEstatisticas();
  const { itens: recentes } = listarProtocolos({ limite: 6 });
  const porTipo = Object.entries(stats.porTipo).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <h1 className="font-display text-2xl text-(--color-institutional)">
        Painel geral
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Metrica label="Total de protocolos" valor={stats.total} />
        <Metrica
          label="Aberto"
          valor={stats.porStatus.ABERTO ?? 0}
          cor={STATUS_COLOR.ABERTO}
        />
        <Metrica
          label="Em andamento"
          valor={stats.porStatus.EM_ANDAMENTO ?? 0}
          cor={STATUS_COLOR.EM_ANDAMENTO}
        />
        <Metrica
          label="Concluído"
          valor={stats.porStatus.CONCLUIDO ?? 0}
          cor={STATUS_COLOR.CONCLUIDO}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-medium text-(--color-ink)">
              Protocolos recentes
            </p>
            <Link
              href="/admin/protocolos"
              className="text-sm text-(--color-institutional) underline underline-offset-2"
            >
              Ver todos
            </Link>
          </div>
          <div className="mt-4 divide-y divide-(--color-line)">
            {recentes.map((p) => (
              <Link
                key={p.id}
                href={`/admin/protocolos/${p.id}`}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 hover:opacity-80"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-(--color-ink)">
                    {p.assunto}
                  </p>
                  <p className="text-xs text-(--color-ink-soft)">
                    {p.tipo} · {formatarData(p.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <SeloProtocolo numero={p.numero} size="sm" />
                  <StatusBadge status={p.status as StatusProtocolo} />
                </div>
              </Link>
            ))}
            {recentes.length === 0 && (
              <p className="py-6 text-center text-sm text-(--color-ink-soft)">
                Nenhum protocolo registrado ainda.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
          <p className="font-medium text-(--color-ink)">Por tipo de solicitação</p>
          <div className="mt-4 space-y-3">
            {porTipo.map(([tipo, total]) => {
              const pct = Math.max(4, Math.round((total / stats.total) * 100));
              return (
                <div key={tipo} className="text-sm">
                  <div className="flex justify-between text-(--color-ink-soft)">
                    <span>{tipo}</span>
                    <span className="font-mono">{total}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-(--color-paper)">
                    <div
                      className="h-full rounded-full bg-(--color-institutional)"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {porTipo.length === 0 && (
              <p className="text-sm text-(--color-ink-soft)">Sem dados ainda.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
        <p className="font-medium text-(--color-ink)">Distribuição por status</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(STATUS_LABEL) as StatusProtocolo[]).map((status) => (
            <span key={status} className="inline-flex">
              <StatusBadge status={status} />
              <span className="ml-1.5 self-center font-mono text-xs text-(--color-ink-soft)">
                {stats.porStatus[status] ?? 0}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Metrica({
  label,
  valor,
  cor,
}: {
  label: string;
  valor: number;
  cor?: string;
}) {
  return (
    <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-5">
      <p
        className="font-display text-3xl"
        style={{ color: cor ?? "var(--color-institutional)" }}
      >
        {valor}
      </p>
      <p className="mt-1 text-sm text-(--color-ink-soft)">{label}</p>
    </div>
  );
}
