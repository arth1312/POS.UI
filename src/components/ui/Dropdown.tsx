import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

interface DropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { label: string; value: string }[];
}

export function Dropdown({ label, options, className, ...props }: DropdownProps) {
  return (
    <div className="relative inline-block w-full">
      {label && <label className="block text-xs font-medium text-gray-400 mb-1">{label}</label>}
      <div className="relative">
        <select
          className={cn(
            "w-full appearance-none bg-secondary text-foreground border border-border rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all",
            className
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <ChevronDown className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
