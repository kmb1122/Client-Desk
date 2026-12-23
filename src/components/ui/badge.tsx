export type BadgeTone =
  | "neutral"
  | "info"
  | "warning"
  | "progress"
  | "success"
  | "error";

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted/10 text-muted",
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
  progress: "bg-progress/10 text-progress",
  success: "bg-success/10 text-success",
  error: "bg-error/10 text-error",
};

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
