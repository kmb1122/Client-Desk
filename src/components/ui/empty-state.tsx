interface EmptyStateProps {
  title: string;
  message?: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed border-field-border/60 px-6 py-10 text-center">
      <p className="font-medium">{title}</p>
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
