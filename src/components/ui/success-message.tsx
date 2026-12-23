interface SuccessMessageProps {
  children: React.ReactNode;
}

export function SuccessMessage({ children }: SuccessMessageProps) {
  return (
    <p
      role="status"
      className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
    >
      {children}
    </p>
  );
}
