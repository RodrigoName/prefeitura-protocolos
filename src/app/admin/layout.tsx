import Link from "next/link";
import { obterSessao } from "@/lib/auth";
import { logoutAction } from "./actions";

export const metadata = { title: "Painel administrativo | Vale Verde" };

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessao = await obterSessao();

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-6 py-10">
      <aside className="w-56 shrink-0">
        <div className="rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-4">
          <p className="text-xs uppercase tracking-wide text-(--color-ink-soft)">
            Sessão
          </p>
          <p className="mt-1 font-medium text-(--color-ink)">{sessao?.nome}</p>
          <p className="text-xs text-(--color-ink-soft)">{sessao?.cargo}</p>
        </div>

        <nav className="mt-4 space-y-1 text-sm">
          <Link
            href="/admin"
            className="block rounded-md px-3 py-2 text-(--color-ink) transition hover:bg-(--color-paper-raised)"
          >
            Painel geral
          </Link>
          <Link
            href="/admin/protocolos"
            className="block rounded-md px-3 py-2 text-(--color-ink) transition hover:bg-(--color-paper-raised)"
          >
            Protocolos
          </Link>
        </nav>

        <form action={logoutAction} className="mt-4">
          <button
            type="submit"
            className="w-full rounded-md border border-(--color-line) px-3 py-2 text-left text-sm text-(--color-ink-soft) transition hover:bg-(--color-paper-raised)"
          >
            Sair
          </button>
        </form>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
