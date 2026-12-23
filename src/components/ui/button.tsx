import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "danger";

interface ButtonProps {
  type?: "button" | "submit" | "reset";
  // primary for the main action, secondary for the rest, danger to confirm a refusal
  variant?: ButtonVariant;
  fullWidth?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-primary text-on-primary enabled:hover:bg-primary-hover [a&]:hover:bg-primary-hover",
  secondary:
    "border-field-border bg-surface text-foreground enabled:hover:border-primary enabled:hover:text-primary [a&]:hover:border-primary [a&]:hover:text-primary",
  danger: "border-transparent bg-error text-on-error enabled:hover:opacity-90",
};

export function Button({
  type = "button",
  variant = "primary",
  fullWidth = false,
  onClick,
  disabled,
  href,
  children,
}: ButtonProps) {
  const className = `inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border px-4 py-2 text-center text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
    fullWidth ? "w-full" : "w-fit"
  } ${variantClasses[variant]}`;
  if (href) {
    // Prefetching dynamic (no-store) routes makes no-store pages ineligible for
    // the browser's back/forward cache, so links to them opt out.
    return (
      <Link href={href} prefetch={false} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  );
}
