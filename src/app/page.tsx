import Link from "next/link";
import { obterEstatisticas } from "@/lib/protocolos";
import { STATUS_LABEL, STATUS_COLOR, type StatusProtocolo } from "@/lib/types";

export default function HomePage() {
  const stats = obterEstatisticas();
  const statusOrdenados = Object.entries(stats.porStatus).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div>
      {/* Hero: a busca de protocolo é a tarefa mais frequente do cidadão,
          por isso ela ocupa o centro da página, não um banner decorativo. */}
      <section className="border-b border-(--color-line) bg-(--color-paper-raised)">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 text-sm uppercase tracking-wide text-(--color-seal-dark)">
              Ouvidoria Municipal
            </p>
            <h1 className="font-display text-4xl leading-tight text-(--color-institutional) md:text-5xl">
              Sua voz registrada,
              <br />
              acompanhada até o fim.
            </h1>
            <p className="mt-5 max-w-md text-(--color-ink-soft)">
              Abra reclamações, denúncias, sugestões, elogios ou pedidos de
              serviço para a Prefeitura de Vale Verde e acompanhe cada etapa
              do andamento em tempo real.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/novo-protocolo"
                className="rounded-md bg-(--color-institutional) px-5 py-3 text-sm font-medium text-white transition hover:bg-(--color-institutional-light)"
              >
                Abrir novo protocolo
              </Link>
              <Link
                href="/consultar"
                className="rounded-md border border-(--color-institutional) px-5 py-3 text-sm font-medium text-(--color-institutional) transition hover:bg-(--color-institutional)/5"
              >
                Já tenho um protocolo
              </Link>
            </div>
          </div>

          <form
            action="/consultar"
            className="rounded-xl border border-(--color-line) bg-(--color-paper) p-6 shadow-sm"
          >
            <label
              htmlFor="numero"
              className="font-display text-lg text-(--color-institutional)"
            >
              Consultar andamento
            </label>
            <p className="mt-1 text-sm text-(--color-ink-soft)">
              Informe o número recebido no momento da abertura, no formato
              ANO.SEQUENCIAL.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                id="numero"
                name="numero"
                placeholder="2026.000123"
                className="w-full rounded-md border border-(--color-line) bg-white px-3 py-2 font-mono text-sm outline-none focus:border-(--color-institutional) focus:ring-2 focus:ring-(--color-institutional)/20"
              />
              <button
                type="submit"
                className="shrink-0 rounded-md bg-(--color-seal) px-4 py-2 text-sm font-medium text-white transition hover:bg-(--color-seal-dark)"
              >
                Consultar
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Painel de transparência: números reais do banco de dados do projeto */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl text-(--color-institutional)">
            Transparência em números
          </h2>
          <span className="font-mono text-xs text-(--color-ink-soft)">
            atualizado em tempo real
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <CardEstatistica label="Protocolos registrados" valor={stats.total} />
          <CardEstatistica
            label="Abertos nos últimos 30 dias"
            valor={stats.abertosUltimos30Dias}
          />
          <CardEstatistica
            label="Concluídos nos últimos 30 dias"
            valor={stats.concluidosUltimos30Dias}
          />
        </div>

        {statusOrdenados.length > 0 && (
          <div className="mt-8 rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
            <p className="mb-4 font-medium text-(--color-ink)">
              Distribuição por status
            </p>
            <div className="space-y-3">
              {statusOrdenados.map(([status, total]) => {
                const pct = Math.max(4, Math.round((total / stats.total) * 100));
                const cor = STATUS_COLOR[status as StatusProtocolo];
                return (
                  <div key={status} className="flex items-center gap-3 text-sm">
                    <span className="w-40 shrink-0 text-(--color-ink-soft)">
                      {STATUS_LABEL[status as StatusProtocolo]}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-(--color-paper)">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: cor }}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right font-mono text-(--color-ink-soft)">
                      {total}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Como funciona */}
      <section className="border-t border-(--color-line) bg-(--color-paper-raised)">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="font-display text-2xl text-(--color-institutional)">
            Como funciona
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <Passo
              titulo="1. Registro"
              texto="Você descreve a solicitação, anexa documentos ou fotos e recebe um número de protocolo único."
            />
            <Passo
              titulo="2. Triagem e execução"
              texto="A equipe responsável analisa, encaminha ao setor competente e atualiza o status a cada etapa."
            />
            <Passo
              titulo="3. Retorno"
              texto="Você acompanha o histórico completo até a conclusão, com justificativa em caso de indeferimento."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function CardEstatistica({ label, valor }: { label: string; valor: number }) {
  return (
    <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6">
      <p className="font-display text-3xl text-(--color-institutional)">
        {valor}
      </p>
      <p className="mt-1 text-sm text-(--color-ink-soft)">{label}</p>
    </div>
  );
}

function Passo({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div>
      <p className="font-display text-lg text-(--color-seal-dark)">{titulo}</p>
      <p className="mt-2 text-sm text-(--color-ink-soft)">{texto}</p>
    </div>
  );
}
