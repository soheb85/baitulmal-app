import { ArrowLeft, type LucideIcon } from "lucide-react";
import Logo from "@/components/layout/Logo";
import IconButton from "@/components/ui/IconButton";

type AuthLayoutProps = {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onBack: () => void;
  children: React.ReactNode;
};

// Shared frame for login, sign up and forgot password: the form, beside a green panel on computers
export default function AuthLayout({ icon: Icon, title, subtitle, onBack, children }: AuthLayoutProps) {
  return (
    <div className="w-full min-h-dvh grid lg:grid-cols-2">
      <aside className="hero hidden lg:flex flex-col justify-between p-12">
        <div className="flex items-center gap-3">
          <Logo className="w-12 h-12" />
          <div>
            <p className="text-xl font-semibold leading-tight">Anwarul Quran</p>
            <p className="text-base text-green-100">Baitulmal</p>
          </div>
        </div>
        <p className="max-w-md text-4xl xl:text-5xl font-semibold leading-tight tracking-tight">
          Every family looked after, every ration accounted for.
        </p>
        <p className="text-base text-green-100">For members, trustees and volunteers</p>
      </aside>

      <main className="w-full max-w-md mx-auto flex flex-col px-5 pt-5 pb-8">
        <IconButton icon={ArrowLeft} label="Go back" onClick={onBack} />
        <div className="flex-1 flex flex-col justify-center py-6 animate-in fade-in slide-in-from-bottom-4">
          <span className="mb-5 w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
            <Icon className="w-7 h-7 text-green-700 dark:text-green-400" />
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">{title}</h1>
          <p className="mt-1.5 mb-8 text-base text-gray-500 dark:text-gray-400">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
