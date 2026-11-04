import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Radix Select does not accept "" as a value, so "no choice" is mapped to this
const NONE = "__none__";

export interface SelectOption {
  value: string;
  label: string;
}

// a Select wired to react-hook-form; an empty string means "nothing chosen"
export default function FormSelect<T extends FieldValues>({
  control,
  name,
  options,
  placeholder = "Select",
  emptyLabel,
  disabled,
  id,
}: {
  control: Control<T>;
  name: Path<T>;
  options: SelectOption[];
  placeholder?: string;
  emptyLabel?: string; // shows an extra "none" row with this text
  disabled?: boolean;
  id?: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select
          value={field.value ? String(field.value) : emptyLabel ? NONE : undefined}
          onValueChange={(v) => field.onChange(v === NONE ? "" : v)}
          disabled={disabled}
        >
          <SelectTrigger id={id} className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {emptyLabel && <SelectItem value={NONE}>{emptyLabel}</SelectItem>}
            {options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  );
}
