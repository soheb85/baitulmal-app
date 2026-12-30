import { cn } from "@/lib/utils";

const WIDTHS = { narrow: "max-w-3xl", wide: "max-w-7xl" };

type PageBodyProps = { width?: keyof typeof WIDTHS; className?: string; children: React.ReactNode };

// The content under a PageHeader: "narrow" for forms and single records, "wide" for lists
export default function PageBody({ width = "wide", className, children }: PageBodyProps) {
  return <main className={cn("w-full mx-auto px-5 lg:px-8 pt-5 pb-10 space-y-5", WIDTHS[width], className)}>{children}</main>;
}
