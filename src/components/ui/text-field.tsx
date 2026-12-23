interface TextFieldProps {
  label: string;
  name: string;
  type?: "text" | "email" | "password" | "number" | "date";
  required?: boolean;
  value?: string;
  defaultValue?: string;
  min?: string;
  step?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
}

export function TextField({
  label,
  name,
  type = "text",
  required,
  value,
  defaultValue,
  min,
  step,
  onChange,
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        value={value}
        defaultValue={defaultValue}
        min={min}
        step={step}
        onChange={onChange}
        className="w-full"
      />
    </div>
  );
}
