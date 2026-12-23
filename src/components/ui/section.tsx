interface SectionProps {
  title: string;
  // names the section for screen readers when the title alone isn't clear
  label?: string;
  // controls or details shown beside the heading
  aside?: React.ReactNode;
  children: React.ReactNode;
}

export function Section({ title, label, aside, children }: SectionProps) {
  return (
    <section aria-label={label ?? title} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-lg font-bold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
