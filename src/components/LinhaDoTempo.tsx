import { STATUS_COLOR, STATUS_LABEL, type StatusProtocolo } from "@/lib/types";
import type { HistoricoStatus } from "@/lib/types";
import { formatarData } from "@/lib/utils";

export function LinhaDoTempo({ eventos }: { eventos: HistoricoStatus[] }) {
  return (
    <ol className="linha-tempo relative space-y-6 pl-10">
      {eventos.map((evento, i) => {
        const cor = STATUS_COLOR[evento.status_novo as StatusProtocolo];
        const ultimo = i === eventos.length - 1;
        return (
          <li key={evento.id} className="relative">
            <span
              className="absolute -left-[34px] top-0 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-(--color-paper-raised)"
              style={{ borderColor: cor }}
              aria-hidden="true"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: cor }}
              />
            </span>
            <div
              className={
                ultimo
                  ? "rounded-lg border border-(--color-line) bg-(--color-paper-raised) p-4 shadow-sm"
                  : "p-1"
              }
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium" style={{ color: cor }}>
                  {STATUS_LABEL[evento.status_novo as StatusProtocolo]}
                </p>
                <time className="font-mono text-xs text-(--color-ink-soft)">
                  {formatarData(evento.created_at)}
                </time>
              </div>
              {evento.observacao && (
                <p className="mt-1 text-sm text-(--color-ink-soft)">
                  {evento.observacao}
                </p>
              )}
              {evento.responsavel && (
                <p className="mt-1 text-xs text-(--color-ink-soft)">
                  Responsável: {evento.responsavel}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
