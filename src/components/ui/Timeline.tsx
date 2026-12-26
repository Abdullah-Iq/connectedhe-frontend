import type { ApplicationHistoryItem } from "@/types";
import { formatDateTime } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

export function Timeline({ items }: { items: ApplicationHistoryItem[] }) {
  if (!items.length) {
    return <p className="muted text-sm">No history events recorded yet.</p>;
  }

  return (
    <div className="timeline">
      {items.map((entry) => (
        <div key={entry.id} className="timeline-item">
          <span className="timeline-dot" aria-hidden="true" />
          <div className="timeline-head">
            <StatusBadge status={entry.status} />
            <span className="timeline-meta">{formatDateTime(entry.createdAt)}</span>
          </div>
          {entry.note && <p className="timeline-note">{entry.note}</p>}
          <p className="timeline-meta">
            By <strong>{entry.updatedBy.name}</strong>
            {entry.updatedBy.organizationName ? ` · ${entry.updatedBy.organizationName}` : ""}
          </p>
        </div>
      ))}
    </div>
  );
}
