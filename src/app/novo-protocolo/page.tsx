import { FormularioNovoProtocolo } from "./FormularioNovoProtocolo";

export const metadata = { title: "Abrir protocolo | Vale Verde" };

export default function NovoProtocoloPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <p className="text-sm uppercase tracking-wide text-(--color-seal-dark)">
        Ouvidoria Municipal
      </p>
      <h1 className="mt-2 font-display text-3xl text-(--color-institutional)">
        Abrir um novo protocolo
      </h1>
      <p className="mt-3 text-(--color-ink-soft)">
        Preencha as informações abaixo. Ao final, você receberá um número de
        protocolo para acompanhar o andamento da sua solicitação.
      </p>

      <div className="mt-8 rounded-xl border border-(--color-line) bg-(--color-paper-raised) p-6 sm:p-8">
        <FormularioNovoProtocolo />
      </div>
    </div>
  );
}
