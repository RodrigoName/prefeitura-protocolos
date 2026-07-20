import { notFound } from "next/navigation";
import {
  buscarPorId,
  listarAnexos,
  listarHistorico,
} from "@/lib/protocolos";
import { StatusBadge } from "@/components/StatusBadge";
import { SeloProtocolo } from "@/components/SeloProtocolo";
import { LinhaDoTempo } from "@/components/LinhaDoTempo";
import { formatarData, formatarTamanhoArquivo } from "@/lib/utils";
import {
  FLUXO_STATUS,
  PRIORIDADE_LABEL,
  SETORES,
  type StatusProtocolo,
} from "@/lib/types";
import { FormularioStatus } from "./FormularioStatus";
import { definirPrioridadeAction } from "./actions";

export default async function DetalheProtocoloPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const protocolo = buscarPorId(id);
  if (!protocolo) notFound();

  const anexos = listarAnexos(id);
  const historico = listarHistorico(id);
  const transicoesValidas = FLUXO_STATUS[protocolo.status as StatusProtocolo];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <SeloProtocolo numero={protocolo.numero} />
        <StatusBadge status={protocolo.status as StatusProtocolo} />
      </div>

      <h1 className="mt-4 font-display text-2xl text-(--color-institutional)">
        {protocolo.assunto}
      </h1>
      <p className="mt-1 text-sm text-(--color-ink-soft)">
        {protocolo.tipo} · {protocolo.categoria} · aberto em{" "}
        {formatarData(protocolo.created_at)}
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
            <p className="font-medium text-(--color-ink)">Descrição</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-(--color-ink-soft)">
              {protocolo.descricao}
            </p>

            {protocolo.endereco && (
              <p className="mt-4 text-sm">
                <span className="font-medium text-(--color-ink)">Local: </span>
                <span className="text-(--color-ink-soft)">
                  {protocolo.endereco}
                </span>
              </p>
            )}

            <div className="mt-4 border-t border-(--color-line) pt-4 text-sm">
              <p className="font-medium text-(--color-ink)">Solicitante</p>
              {protocolo.anonimo ? (
                <p className="mt-1 text-(--color-ink-soft)">
                  Registro anônimo — nenhum dado de identificação foi
                  armazenado.
                </p>
              ) : (
                <div className="mt-1 space-y-0.5 text-(--color-ink-soft)">
                  <p>{protocolo.nome_solicitante || "Não informado"}</p>
                  <p>{protocolo.email_solicitante || "—"}</p>
                  <p>{protocolo.telefone_solicitante || "—"}</p>
                </div>
              )}
            </div>

            {anexos.length > 0 && (
              <div className="mt-4 border-t border-(--color-line) pt-4">
                <p className="font-medium text-(--color-ink)">
                  Anexos ({anexos.length})
                </p>
                <ul className="mt-2 space-y-1 text-sm">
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
          </section>

          <section className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
            <p className="mb-5 font-medium text-(--color-ink)">
              Histórico de andamento
            </p>
            <LinhaDoTempo eventos={historico} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
            <p className="mb-4 font-medium text-(--color-ink)">
              Atualizar workflow
            </p>
            <FormularioStatus
              protocoloId={protocolo.id}
              transicoesValidas={transicoesValidas}
            />
          </section>

          <section className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
            <p className="mb-4 font-medium text-(--color-ink)">
              Prioridade e setor responsável
            </p>
            <form action={definirPrioridadeAction} className="space-y-4">
              <input type="hidden" name="protocoloId" value={protocolo.id} />
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-(--color-ink)">
                  Prioridade
                </span>
                <select
                  name="prioridade"
                  defaultValue={protocolo.prioridade}
                  className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
                >
                  {Object.entries(PRIORIDADE_LABEL).map(([valor, label]) => (
                    <option key={valor} value={valor}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-(--color-ink)">
                  Setor responsável
                </span>
                <select
                  name="setor"
                  defaultValue={protocolo.setor_responsavel ?? ""}
                  className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
                >
                  <option value="">Não atribuído</option>
                  {SETORES.map((setor) => (
                    <option key={setor} value={setor}>
                      {setor}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="w-full rounded-md border border-(--color-institutional) px-4 py-2 text-sm font-medium text-(--color-institutional) transition hover:bg-(--color-institutional)/5"
              >
                Salvar
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
