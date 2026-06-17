type Props = {
  label: string;
  className?: string;
};

export function DataSafetyBadge({ label, className }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-pill bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 ${className ?? ""}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
      </svg>
      {label}
    </span>
  );
}
