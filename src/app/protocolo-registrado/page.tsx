import Link from "next/link";
import { notFound } from "next/navigation";
import { buscarPorNumero } from "@/lib/protocolos";
import { SeloProtocolo } from "@/components/SeloProtocolo";

export const metadata = { title: "Protocolo registrado | Vale Verde" };

export default async function ProtocoloRegistradoPage({
  searchParams,
}: {
  searchParams: Promise<{ numero?: string }>;
}) {
  const { numero } = await searchParams;
  if (!numero) notFound();

  const protocolo = buscarPorNumero(numero);
  if (!protocolo) notFound();

  return (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-(--color-status-concluido) text-(--color-status-concluido)">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </span>

      <h1 className="mt-6 font-display text-3xl text-(--color-institutional)">
        Protocolo registrado com sucesso
      </h1>
      <p className="mt-3 text-(--color-ink-soft)">
        Guarde o número abaixo — ele é a única forma de acompanhar o
        andamento da sua solicitação.
      </p>

      <div className="mt-6 flex justify-center">
        <SeloProtocolo numero={protocolo.numero} size="lg" />
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          href={`/consultar?numero=${protocolo.numero}`}
          className="rounded-md bg-(--color-institutional) px-5 py-3 text-sm font-medium text-white transition hover:bg-(--color-institutional-light)"
        >
          Acompanhar este protocolo
        </Link>
        <Link
          href="/"
          className="rounded-md border border-(--color-line) px-5 py-3 text-sm font-medium text-(--color-ink) transition hover:bg-(--color-paper)"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
