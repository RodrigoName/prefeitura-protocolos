import { STATUS_COLOR, STATUS_LABEL, type StatusProtocolo } from "@/lib/types";

export function StatusBadge({ status }: { status: StatusProtocolo }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium"
      style={{
        color: STATUS_COLOR[status],
        backgroundColor: `color-mix(in srgb, ${STATUS_COLOR[status]} 14%, transparent)`,
        border: `1px solid color-mix(in srgb, ${STATUS_COLOR[status]} 45%, transparent)`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: STATUS_COLOR[status] }}
      />
      {STATUS_LABEL[status]}
    </span>
  );
}
