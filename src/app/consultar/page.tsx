import { buscarPorNumero, listarAnexos, listarHistorico } from "@/lib/protocolos";
import { StatusBadge } from "@/components/StatusBadge";
import { SeloProtocolo } from "@/components/SeloProtocolo";
import { LinhaDoTempo } from "@/components/LinhaDoTempo";
import { formatarDataCurta, formatarTamanhoArquivo } from "@/lib/utils";
import { STATUS_DESCRICAO, type StatusProtocolo } from "@/lib/types";

export const metadata = { title: "Consultar protocolo | Vale Verde" };

export default async function ConsultarPage({
  searchParams,
}: {
  searchParams: Promise<{ numero?: string }>;
}) {
  const { numero } = await searchParams;
  const protocolo = numero ? buscarPorNumero(numero) : undefined;

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <p className="text-sm uppercase tracking-wide text-(--color-seal-dark)">
        Ouvidoria Municipal
      </p>
      <h1 className="mt-2 font-display text-3xl text-(--color-institutional)">
        Consultar protocolo
      </h1>
      <p className="mt-3 text-(--color-ink-soft)">
        Digite o número recebido no momento da abertura da solicitação.
      </p>

      <form action="/consultar" className="mt-6 flex gap-2">
        <input
          name="numero"
          defaultValue={numero}
          placeholder="2026.000123"
          className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 font-mono text-sm outline-none focus:border-(--color-institutional) focus:ring-2 focus:ring-(--color-institutional)/20"
        />
        <button
          type="submit"
          className="shrink-0 rounded-md bg-(--color-institutional) px-5 py-2 text-sm font-medium text-white transition hover:bg-(--color-institutional-light)"
        >
          Consultar
        </button>
      </form>

      {numero && !protocolo && (
        <div className="mt-8 rounded-lg border border-(--color-line) bg-(--color-paper-raised) p-6 text-sm text-(--color-ink-soft)">
          Nenhum protocolo foi encontrado com o número{" "}
          <span className="font-mono text-(--color-ink)">{numero}</span>.
          Verifique se digitou corretamente, incluindo o ano.
        </div>
      )}

      {protocolo && (
        <ProtocoloEncontrado
          protocolo={protocolo}
          anexos={listarAnexos(protocolo.id)}
          historico={listarHistorico(protocolo.id)}
        />
      )}
    </div>
  );
}

function ProtocoloEncontrado({
  protocolo,
  anexos,
  historico,
}: {
  protocolo: ReturnType<typeof buscarPorNumero>;
  anexos: ReturnType<typeof listarAnexos>;
  historico: ReturnType<typeof listarHistorico>;
}) {
  if (!protocolo) return null;
  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SeloProtocolo numero={protocolo.numero} />
          <StatusBadge status={protocolo.status as StatusProtocolo} />
        </div>
        <h2 className="mt-4 font-display text-xl text-(--color-ink)">
          {protocolo.assunto}
        </h2>
        <p className="mt-1 text-sm text-(--color-ink-soft)">
          {protocolo.tipo} · {protocolo.categoria} · aberto em{" "}
          {formatarDataCurta(protocolo.created_at)}
        </p>
        <p className="mt-4 text-sm text-(--color-ink-soft)">
          {STATUS_DESCRICAO[protocolo.status as StatusProtocolo]}
        </p>

        {anexos.length > 0 && (
          <div className="mt-5 border-t border-(--color-line) pt-4">
            <p className="mb-2 text-sm font-medium text-(--color-ink)">
              Anexos ({anexos.length})
            </p>
            <ul className="space-y-1 text-sm">
              {anexos.map((a) => (
                <li key={a.id}>
                  <a
                    href={a.caminho_arquivo}
                    target="_blank"
                    className="text-(--color-institutional) underline underline-offset-2"
                  >
                    {a.nome_arquivo}
                  </a>{" "}
                  <span className="text-(--color-ink-soft)">
                    ({formatarTamanhoArquivo(a.tamanho ?? 0)})
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
        <p className="mb-5 font-medium text-(--color-ink)">
          Histórico de andamento
        </p>
        <LinhaDoTempo eventos={historico} />
      </div>
    </div>
  );
}
