import { Loader2 } from "lucide-react";

export default function NavigationLoader({ message = "Just a moment..." }: { message?: string }) {
  return (
    <div
      role="status"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 p-6 bg-gray-50/90 dark:bg-gray-950/90 backdrop-blur-sm animate-in fade-in"
    >
      <Loader2 className="w-10 h-10 text-green-600 dark:text-green-500 animate-spin" />
      <p className="text-base font-semibold text-gray-700 dark:text-gray-200 text-center">{message}</p>
    </div>
  );
}
