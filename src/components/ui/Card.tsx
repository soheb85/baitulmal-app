import { cn } from "@/lib/utils";

type CardProps = { title?: string; className?: string; children: React.ReactNode };

export default function Card({ title, className, children }: CardProps) {
  return (
    <section
      className={cn(
        "surface w-full min-w-0 p-4 sm:p-5",
        className
      )}
    >
      {title && <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">{title}</h3>}
      {children}
    </section>
  );
}
