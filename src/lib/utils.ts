export function formatarData(iso: string): string {
  // Datas são gravadas em UTC pelo SQLite (datetime('now')); exibimos em pt-BR.
  const data = new Date(iso.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}

export function formatarDataCurta(iso: string): string {
  const data = new Date(iso.replace(" ", "T") + "Z");
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(data);
}

export function formatarTamanhoArquivo(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function sanitizarNomeArquivo(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9.\-_]/g, "_")
    .slice(-120);
}
