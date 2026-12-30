// Shown while a page opens: its outline, and a moving line at the top
export default function NavigationLoader({ message = "Just a moment..." }: { message?: string }) {
  return (
    <div role="status" className="w-full min-h-dvh animate-in fade-in">
      <div className="fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-green-600/15">
        <div className="h-full w-1/3 rounded-full bg-green-600 page-progress" />
      </div>
      <div className="flex items-center gap-3 px-5 lg:px-8 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="w-11 h-11 rounded-xl skeleton" />
        <p className="text-base font-medium text-gray-500 dark:text-gray-400">{message}</p>
      </div>
      <div aria-hidden className="mx-auto max-w-7xl px-5 lg:px-8 pt-5 space-y-5">
        <div className="h-36 rounded-[1.25rem] skeleton" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-28 rounded-[1.25rem] skeleton" />
          ))}
        </div>
      </div>
    </div>
  );
}
