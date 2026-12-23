interface DetailListProps {
  children: React.ReactNode;
}

export function DetailList({ children }: DetailListProps) {
  return <dl className="flex flex-wrap gap-x-10 gap-y-4">{children}</dl>;
}

interface DetailProps {
  label: string;
  children: React.ReactNode;
}

export function Detail({ label, children }: DetailProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  );
}
