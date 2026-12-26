import type { ApplicationStatus } from "@/types";
import { STATUS_LABELS } from "@/lib/format";

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      {STATUS_LABELS[status] || status.replaceAll("_", " ")}
    </span>
  );
}
