"use client";

import { useId, useState } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LucideIcon;
  error?: string;
  valid?: boolean;
  trailing?: React.ReactNode;
};

// text-base (16px) matters: iPhones zoom the whole page into inputs with smaller text
export default function TextField({
  label,
  icon: Icon,
  error,
  valid,
  trailing,
  type,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        )}
        <input
          id={id}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "w-full h-13 px-4 rounded-2xl border bg-white dark:bg-gray-900 text-base font-medium text-gray-900 dark:text-white placeholder:text-gray-400 placeholder:font-normal outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/15",
            error ? "border-red-500" : valid ? "border-green-500" : "border-gray-200 dark:border-gray-700",
            Icon && "pl-12",
            (isPassword || trailing) && "pr-12",
            className
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-0 top-0 h-13 w-12 flex items-center justify-center text-gray-400"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        ) : (
          trailing && <div className="absolute right-4 top-1/2 -translate-y-1/2">{trailing}</div>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
