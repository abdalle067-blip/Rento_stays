type Props = {
  statement: string;
  className?: string;
};

export function PrivacyStatement({ statement, className }: Props) {
  return (
    <p
      className={`flex items-start gap-2 rounded-soft bg-ink-50 px-3 py-2 text-xs text-ink-600 ${className ?? ""}`}
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <rect x="3" y="11" width="18" height="11" rx="2" />
        <path strokeLinecap="round" d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
      <span>{statement}</span>
    </p>
  );
}
