import Link from "next/link";

const className =
  "cursor-pointer rounded-sm font-medium text-primary underline underline-offset-2 hover:text-primary-hover";

type TextLinkProps = { children: React.ReactNode } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

// a link inside a sentence; pass onClick when it changes the page instead of leaving it
export function TextLink({ href, onClick, children }: TextLinkProps) {
  if (href) {
    return (
      <Link href={href} prefetch={false} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
}
