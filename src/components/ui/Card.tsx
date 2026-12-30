import { cn } from "@/lib/utils";

type CardProps = { title?: string; className?: string; children: React.ReactNode };

export default function Card({ title, className, children }: CardProps) {
  return (
    <section
      className={cn(
        "w-full min-w-0 p-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl",
        className
      )}
    >
      {title && <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">{title}</h3>}
      {children}
    </section>
  );
}
