"use client";

import { useActionState, useState } from "react";
import { criarProtocoloAction, type EstadoNovoProtocolo } from "./actions";
import { CATEGORIAS_PROTOCOLO, TIPOS_PROTOCOLO } from "@/lib/types";
import { cn } from "@/lib/utils";

const ESTADO_INICIAL: EstadoNovoProtocolo = {};

export function FormularioNovoProtocolo() {
  const [estado, formAction, pendente] = useActionState(
    criarProtocoloAction,
    ESTADO_INICIAL
  );
  const [anonimo, setAnonimo] = useState(false);

  const erroCampo = (campo: string) => estado.camposInvalidos?.[campo];

  return (
    <form action={formAction} className="space-y-8" noValidate>
      {estado.erro && (
        <div className="rounded-md border border-(--color-status-indeferido) bg-(--color-status-indeferido)/10 px-4 py-3 text-sm text-(--color-status-indeferido)">
          {estado.erro}
        </div>
      )}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <Campo label="Tipo de solicitação" erro={erroCampo("tipo")}>
          <select
            name="tipo"
            defaultValue=""
            className={campoClasses(!!erroCampo("tipo"))}
          >
            <option value="" disabled>
              Selecione
            </option>
            {TIPOS_PROTOCOLO.map((tipo) => (
              <option key={tipo} value={tipo}>
                {tipo}
              </option>
            ))}
          </select>
        </Campo>

        <Campo label="Categoria / área municipal" erro={erroCampo("categoria")}>
          <select
            name="categoria"
            defaultValue=""
            className={campoClasses(!!erroCampo("categoria"))}
          >
            <option value="" disabled>
              Selecione
            </option>
            {CATEGORIAS_PROTOCOLO.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </Campo>
      </fieldset>

      <Campo label="Assunto" erro={erroCampo("assunto")}>
        <input
          name="assunto"
          maxLength={200}
          placeholder="Ex.: Buraco na Rua das Palmeiras"
          className={campoClasses(!!erroCampo("assunto"))}
        />
      </Campo>

      <Campo
        label="Descrição detalhada"
        erro={erroCampo("descricao")}
        dica="Inclua local, datas e qualquer informação que ajude no atendimento."
      >
        <textarea
          name="descricao"
          rows={6}
          maxLength={4000}
          className={campoClasses(!!erroCampo("descricao"))}
        />
      </Campo>

      <Campo label="Endereço ou local relacionado (opcional)">
        <input name="endereco" maxLength={300} className={campoClasses(false)} />
      </Campo>

      <Campo label="Documentos ou fotos (opcional)" dica="PDF, DOC, JPG, PNG ou WEBP — até 10 MB por arquivo.">
        <input
          type="file"
          name="anexos"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
          className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-(--color-institutional) file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-(--color-institutional-light)"
        />
      </Campo>

      <div className="rounded-lg border border-(--color-line) bg-(--color-paper) p-5">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="anonimo"
            checked={anonimo}
            onChange={(e) => setAnonimo(e.target.checked)}
            className="mt-1 h-4 w-4"
          />
          <span className="text-sm">
            <span className="font-medium text-(--color-ink)">
              Desejo registrar de forma anônima
            </span>
            <br />
            <span className="text-(--color-ink-soft)">
              Nenhum dado de identificação será armazenado. O acompanhamento
              continuará disponível pelo número do protocolo.
            </span>
          </span>
        </label>

        {!anonimo && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Campo label="Nome (opcional)">
              <input name="nomeSolicitante" maxLength={150} className={campoClasses(false)} />
            </Campo>
            <Campo label="Telefone (opcional)">
              <input name="telefoneSolicitante" maxLength={30} className={campoClasses(false)} />
            </Campo>
            <Campo
              label="E-mail (opcional)"
              erro={erroCampo("emailSolicitante")}
              className="sm:col-span-2"
            >
              <input
                name="emailSolicitante"
                type="email"
                maxLength={150}
                className={campoClasses(!!erroCampo("emailSolicitante"))}
              />
            </Campo>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={pendente}
        className="w-full rounded-md bg-(--color-institutional) px-5 py-3 text-sm font-medium text-white transition hover:bg-(--color-institutional-light) disabled:opacity-60 sm:w-auto"
      >
        {pendente ? "Enviando..." : "Registrar protocolo"}
      </button>
    </form>
  );
}

function Campo({
  label,
  dica,
  erro,
  children,
  className,
}: {
  label: string;
  dica?: string;
  erro?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block text-sm", className)}>
      <span className="mb-1.5 block font-medium text-(--color-ink)">{label}</span>
      {children}
      {dica && !erro && (
        <span className="mt-1 block text-xs text-(--color-ink-soft)">{dica}</span>
      )}
      {erro && (
        <span className="mt-1 block text-xs text-(--color-status-indeferido)">
          {erro}
        </span>
      )}
    </label>
  );
}

function campoClasses(comErro: boolean) {
  return cn(
    "w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:ring-2",
    comErro
      ? "border-(--color-status-indeferido) focus:ring-(--color-status-indeferido)/20"
      : "border-(--color-line) focus:border-(--color-institutional) focus:ring-(--color-institutional)/20"
  );
}
