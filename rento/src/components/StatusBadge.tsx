import type { SubmissionStatus } from "@/lib/listing-storage";

type Props = {
  status: SubmissionStatus;
  label: string;
};

const STYLES: Record<SubmissionStatus, string> = {
  queued: "bg-ink-100 text-ink-700",
  processing: "bg-violet-100 text-violet-700",
  pending_admin: "bg-gold-100 text-gold-800",
  needs_changes: "bg-rose-100 text-rose-700",
  live: "bg-mint-50 text-emerald-700",
  rented: "bg-ink-100 text-ink-500",
  rejected: "bg-rose-100 text-rose-700",
};

export function StatusBadge({ status, label }: Props) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${STYLES[status]}`}>
      <span aria-hidden className="grid h-1.5 w-1.5 place-items-center rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}
