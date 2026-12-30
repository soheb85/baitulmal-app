// A label with its value. Use inside <dl>.
export default function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 first:pt-0 last:pb-0">
      <dt className="shrink-0 text-sm text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="min-w-0 text-right text-base font-medium text-gray-900 dark:text-white break-words">{children}</dd>
    </div>
  );
}
