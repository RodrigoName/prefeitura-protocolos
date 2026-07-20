export function SeloProtocolo({
  numero,
  size = "md",
}: {
  numero: string;
  size?: "sm" | "md" | "lg";
}) {
  const tamanhos = {
    sm: "text-xs px-2.5 py-1",
    md: "text-sm px-3.5 py-1.5",
    lg: "text-lg px-5 py-2.5",
  };
  return (
    <span className={`selo ${tamanhos[size]}`}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="5" />
        <path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5" />
      </svg>
      Nº {numero}
    </span>
  );
}
