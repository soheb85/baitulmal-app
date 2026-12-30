import { ArrowLeft, type LucideIcon } from "lucide-react";
import IconButton from "@/components/ui/IconButton";

type AuthLayoutProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onBack: () => void;
  children: React.ReactNode;
};

// Shared frame for login, sign up and forgot password
export default function AuthLayout({ icon: Icon, title, subtitle, onBack, children }: AuthLayoutProps) {
  return (
    <main className="w-full min-h-dvh flex flex-col px-5 pt-5 pb-8">
      <IconButton icon={ArrowLeft} label="Go back" onClick={onBack} />

      <div className="flex-1 flex flex-col justify-center py-6 animate-in fade-in slide-in-from-bottom-4">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
            <Icon className="w-8 h-8 text-green-700 dark:text-green-400" />
          </span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="mt-1.5 text-base text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
