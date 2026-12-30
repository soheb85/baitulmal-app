import { ArrowLeft } from "lucide-react";
import IconButton from "@/components/ui/IconButton";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  onBack: () => void;
  children?: React.ReactNode; // Buttons on the right
};

export default function PageHeader({ title, subtitle, onBack, children }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 w-full flex items-center gap-3 px-5 lg:px-8 py-3 bg-gray-50/85 dark:bg-gray-950/85 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
      <IconButton icon={ArrowLeft} label="Go back" onClick={onBack} />
      <div className="flex-1 min-w-0">
        <h1 className="text-xl lg:text-2xl font-semibold leading-tight tracking-tight text-gray-900 dark:text-white truncate">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
