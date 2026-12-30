import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-green-700 hover:bg-green-800 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_6px_16px_-8px_rgb(15_101_64/0.7)]",
  secondary:
    "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700",
  danger: "bg-red-600 hover:bg-red-700 text-white shadow-sm",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  icon?: LucideIcon;
  loading?: boolean;
};

export default function Button({
  variant = "primary",
  icon: Icon,
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "w-full min-h-13 px-5 rounded-2xl text-base font-semibold flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {loading ? <Loader2 className="w-5 h-5 shrink-0 animate-spin" /> : Icon && <Icon className="w-5 h-5 shrink-0" />}
      {children}
    </button>
  );
}
