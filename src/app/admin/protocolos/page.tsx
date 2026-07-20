import Link from "next/link";
import { listarProtocolos } from "@/lib/protocolos";
import { StatusBadge } from "@/components/StatusBadge";
import { SeloProtocolo } from "@/components/SeloProtocolo";
import { formatarData } from "@/lib/utils";
import {
  STATUS_LABEL,
  TIPOS_PROTOCOLO,
  type StatusProtocolo,
} from "@/lib/types";

const POR_PAGINA = 15;

export default async function AdminProtocolosPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    tipo?: string;
    busca?: string;
    pagina?: string;
  }>;
}) {
  const params = await searchParams;
  const pagina = Math.max(1, Number(params.pagina ?? "1") || 1);

  const { itens, total } = listarProtocolos({
    status: params.status || undefined,
    tipo: params.tipo || undefined,
    busca: params.busca || undefined,
    limite: POR_PAGINA,
    offset: (pagina - 1) * POR_PAGINA,
  });

  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-(--color-institutional)">
          Protocolos
        </h1>
        <p className="text-sm text-(--color-ink-soft)">{total} encontrados</p>
      </div>

      <form className="mt-5 flex flex-wrap gap-3 rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-4">
        <input
          name="busca"
          defaultValue={params.busca}
          placeholder="Buscar por número ou assunto..."
          className="min-w-[220px] flex-1 rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm outline-none focus:border-(--color-institutional)"
        />
        <select
          name="status"
          defaultValue={params.status ?? ""}
          className="rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos os status</option>
          {(Object.keys(STATUS_LABEL) as StatusProtocolo[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <select
          name="tipo"
          defaultValue={params.tipo ?? ""}
          className="rounded-md border border-(--color-line) bg-white px-3 py-2 text-sm"
        >
          <option value="">Todos os tipos</option>
          {TIPOS_PROTOCOLO.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-(--color-institutional) px-4 py-2 text-sm font-medium text-white hover:bg-(--color-institutional-light)"
        >
          Filtrar
        </button>
      </form>

      <div className="mt-5 overflow-x-auto rounded-xl border border-(--color-line) bg-(--color-paper-raised)">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-(--color-line) text-xs uppercase tracking-wide text-(--color-ink-soft)">
            <tr>
              <th className="px-4 py-3">Protocolo</th>
              <th className="px-4 py-3">Assunto</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aberto em</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--color-line)">
            {itens.map((p) => (
              <tr key={p.id} className="hover:bg-(--color-paper)">
                <td className="px-4 py-3">
                  <Link href={`/admin/protocolos/${p.id}`}>
                    <SeloProtocolo numero={p.numero} size="sm" />
                  </Link>
                </td>
                <td className="max-w-xs truncate px-4 py-3">
                  <Link
                    href={`/admin/protocolos/${p.id}`}
                    className="text-(--color-ink) hover:underline"
                  >
                    {p.assunto}
                  </Link>
                </td>
                <td className="px-4 py-3 text-(--color-ink-soft)">{p.tipo}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status as StatusProtocolo} />
                </td>
                <td className="px-4 py-3 text-(--color-ink-soft)">
                  {formatarData(p.created_at)}
                </td>
              </tr>
            ))}
            {itens.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-(--color-ink-soft)"
                >
                  Nenhum protocolo encontrado com os filtros atuais.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPaginas > 1 && (
        <div className="mt-4 flex justify-center gap-2 text-sm">
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={{
                pathname: "/admin/protocolos",
                query: { ...params, pagina: p },
              }}
              className={`rounded-md px-3 py-1.5 ${
                p === pagina
                  ? "bg-(--color-institutional) text-white"
                  : "border border-(--color-line) text-(--color-ink-soft) hover:bg-(--color-paper-raised)"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
