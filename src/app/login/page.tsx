import { FormularioLogin } from "./FormularioLogin";

export const metadata = { title: "Acesso restrito | Vale Verde" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <p className="text-sm uppercase tracking-wide text-(--color-seal-dark)">
        Área interna
      </p>
      <h1 className="mt-2 font-display text-3xl text-(--color-institutional)">
        Acesso restrito
      </h1>
      <p className="mt-3 text-sm text-(--color-ink-soft)">
        Painel destinado aos servidores responsáveis pela triagem e
        atendimento dos protocolos.
      </p>

      <div className="mt-8 rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6 sm:p-8">
        <FormularioLogin />
      </div>

      <p className="mt-6 rounded-md border border-(--color-seal) bg-(--color-seal-light)/20 p-4 text-xs text-(--color-seal-dark)">
        Ambiente de demonstração — use <strong>admin@valeverde.gov.br</strong> /{" "}
        <strong>mudar123</strong> (credenciais criadas pelo script de seed).
      </p>
    </div>
  );
}
