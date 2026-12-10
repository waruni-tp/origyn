
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export default function Input({
  label,
  hint,
  id,
  name,
  className = "",
  ...props
}: InputProps) {
  const inputId = id ?? name;

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="mb-2 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>

      <input
        id={inputId}
        name={name}
        className={`h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#8271B8] focus:ring-4 focus:ring-[#8271B8]/10 dark:border-slate-700 dark:bg-[#292635] dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-[#B7A8EB] dark:focus:ring-[#B7A8EB]/10 ${className}`}
        {...props}
      />

      {hint && (
        <p className="mt-2 text-[11px] leading-5 text-slate-400 dark:text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}
