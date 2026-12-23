interface ErrorMessageProps {
  message?: string | null;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error"
    >
      {message}
    </p>
  );
}
