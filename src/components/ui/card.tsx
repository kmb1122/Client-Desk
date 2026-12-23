interface CardProps {
  children: React.ReactNode;
}

export function Card({ children }: CardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-surface p-5">
      {children}
    </div>
  );
}
