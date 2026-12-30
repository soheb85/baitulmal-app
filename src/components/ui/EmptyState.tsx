import type { LucideIcon } from "lucide-react";

type EmptyStateProps = { icon: LucideIcon; title: string; children?: React.ReactNode };

export default function EmptyState({ icon: Icon, title, children }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 flex flex-col items-center text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
      <Icon className="w-10 h-10 text-gray-400" />
      <p className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">{title}</p>
      {children && <div className="mt-1 max-w-sm text-base text-gray-500 dark:text-gray-400">{children}</div>}
    </div>
  );
}
