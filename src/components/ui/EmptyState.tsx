import type { LucideIcon } from "lucide-react";

type EmptyStateProps = { icon: LucideIcon; title: string; children?: React.ReactNode };

export default function EmptyState({ icon: Icon, title, children }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 flex flex-col items-center text-center rounded-[1.25rem] border border-dashed border-gray-300 dark:border-gray-700">
      <span className="w-16 h-16 rounded-2xl flex items-center justify-center bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400">
        <Icon className="w-8 h-8" />
      </span>
      <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{title}</p>
      {children && <div className="mt-1 max-w-sm text-base text-gray-500 dark:text-gray-400">{children}</div>}
    </div>
  );
}
