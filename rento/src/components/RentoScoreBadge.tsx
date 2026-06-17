import { cn } from "@/lib/utils";

type Props = {
  score: number;
  label: string;
  outOf: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function RentoScoreBadge({ score, label, outOf, size = "md", className }: Props) {
  const sizing =
    size === "sm"
      ? "h-12 w-12 text-base"
      : size === "lg"
        ? "h-24 w-24 text-3xl"
        : "h-16 w-16 text-xl";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <div
        className={cn(
          "grid shrink-0 place-items-center rounded-full font-semibold text-white",
          sizing,
        )}
        style={{
          background:
            "linear-gradient(135deg, #3A6BFF 0%, #6D4ED8 100%)",
          boxShadow: "0 8px 24px -8px rgba(58,107,255,0.5)",
        }}
        aria-label={`${label} ${score.toFixed(1)} ${outOf}`}
      >
        {score.toFixed(1)}
      </div>
      {size !== "sm" && (
        <div className="leading-tight">
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-700">
            {label}
          </div>
          <div className="text-sm text-ink-500">{outOf}</div>
        </div>
      )}
    </div>
  );
}
