interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  // buttons or a badge shown beside the title
  aside?: React.ReactNode;
}

export function PageHeader({ title, description, aside }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight wrap-anywhere sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="wrap-anywhere text-muted">{description}</p>
        )}
      </div>
      {aside}
    </div>
  );
}
