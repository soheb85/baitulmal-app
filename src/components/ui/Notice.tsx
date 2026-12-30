import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  success: "bg-green-50 border-green-200 text-green-900 dark:bg-green-950/40 dark:border-green-900 dark:text-green-200",
  warning: "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-900 dark:text-amber-200",
  danger: "bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-900 dark:text-red-200",
  info: "bg-purple-50 border-purple-200 text-purple-900 dark:bg-purple-950/40 dark:border-purple-900 dark:text-purple-200",
};

type NoticeProps = { tone: keyof typeof TONES; icon: LucideIcon; title: string; children?: React.ReactNode };

// A coloured box for a status or a remark
export default function Notice({ tone, icon: Icon, title, children }: NoticeProps) {
  return (
    <div className={cn("w-full min-w-0 flex items-start gap-3 p-4 border rounded-2xl", TONES[tone])}>
      <Icon className="w-5 h-5 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold">{title}</p>
        {children && <div className="mt-1 text-sm leading-relaxed break-words">{children}</div>}
      </div>
    </div>
  );
}
