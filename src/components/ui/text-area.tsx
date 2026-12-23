interface TextAreaProps {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
  cols?: number;
  required?: boolean;
  defaultValue?: string;
}

export function TextArea({ label, name, required, rows = 4, cols = 50, placeholder, defaultValue }: TextAreaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <textarea id={name} name={name} required={required} rows={rows} cols={cols} placeholder={placeholder} defaultValue={defaultValue} className="w-full resize-y" />
    </div>
  );
}
