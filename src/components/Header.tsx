import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-(--color-line) bg-(--color-institutional) text-white">
      <div className="bg-(--color-institutional-dark) py-1.5 text-center text-xs text-white/70">
        Portal do Cidadão · Prefeitura Municipal de Vale Verde
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-(--color-seal-light) font-display text-lg">
            VV
          </span>
          <span>
            <span className="block font-display text-lg leading-tight">
              Vale Verde
            </span>
            <span className="block text-xs uppercase tracking-wide text-white/70">
              Protocolos &amp; Ouvidoria
            </span>
          </span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <NavLink href="/novo-protocolo">Abrir protocolo</NavLink>
          <NavLink href="/consultar">Consultar protocolo</NavLink>
          <Link
            href="/login"
            className="ml-2 rounded-full border border-white/30 px-4 py-1.5 transition hover:bg-white/10"
          >
            Acesso restrito
          </Link>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full px-4 py-1.5 transition hover:bg-white/10"
    >
      {children}
    </Link>
  );
}
