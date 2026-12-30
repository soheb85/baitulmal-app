import { cn } from "@/lib/utils";

// Eight-pointed star, the app's mark
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn("w-10 h-10 shrink-0", className)}>
      <rect x="10" y="10" width="28" height="28" rx="3" className="fill-green-600" />
      <rect x="10" y="10" width="28" height="28" rx="3" transform="rotate(45 24 24)" className="fill-green-700" fillOpacity=".85" />
      <circle cx="24" cy="24" r="7" className="stroke-gold" strokeWidth="2.5" />
    </svg>
  );
}
