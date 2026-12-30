// Buttons that stay in reach at the bottom of the screen, above the phone's bottom menu
export default function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-(--bottom-nav) z-10 w-full px-5 lg:px-8 py-3 bg-gray-50/85 dark:bg-gray-950/85 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800">
      <div className="mx-auto max-w-3xl">{children}</div>
    </div>
  );
}
