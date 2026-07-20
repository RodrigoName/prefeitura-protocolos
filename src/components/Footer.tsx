export function Footer() {
  return (
    <footer className="mt-16 border-t border-(--color-line) bg-(--color-paper-raised)">
      <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-(--color-ink-soft)">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="font-display text-base text-(--color-ink)">
              Prefeitura Municipal de Vale Verde
            </p>
            <p className="mt-2">Praça Central, 100 — Centro</p>
            <p>Vale Verde — Estado Fictício</p>
            <p>Seg. a sex., 8h às 17h</p>
          </div>
          <div>
            <p className="font-medium text-(--color-ink)">Ouvidoria</p>
            <p className="mt-2">
              Canal oficial para reclamações, denúncias, sugestões e elogios
              sobre os serviços municipais.
            </p>
          </div>
          <div>
            <p className="font-medium text-(--color-ink)">Sobre este projeto</p>
            <p className="mt-2">
              Vale Verde é um município fictício. Este é um projeto de
              portfólio que simula um sistema de Protocolos e Ouvidoria
              municipal, com fluxo de status, anexos e painel administrativo.
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-1 border-t border-(--color-line) pt-4 text-xs md:flex-row md:items-center md:justify-between">
          <p>
            Desenvolvido por{" "}
            <span className="font-medium text-(--color-ink)">
              Rodrigo Ferreira da Silva
            </span>{" "}
            — projeto de portfólio, dados fictícios.
          </p>
          <p>Sistema de Protocolos e Ouvidoria © {new Date().getFullYear()}</p>
        </div>
      </div>
    </footer>
  );
}
