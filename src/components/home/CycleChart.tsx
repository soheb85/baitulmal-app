// Steps of one green, light to dark, because more rations is "more". Checked for contrast in both themes.
const PARTS = [
  { label: "No ration yet", color: "bg-gray-300 dark:bg-gray-700" },
  { label: "1 ration", color: "bg-[#6bbd92] dark:bg-green-700" },
  { label: "2 rations", color: "bg-green-500" },
  { label: "3 or more", color: "bg-green-700 dark:bg-green-300" },
];

// How far the active families are in their 3-year cycle
export default function CycleChart({ counts }: { counts: number[] }) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return (
    <>
      <div aria-hidden className="h-3 flex gap-0.5">
        {PARTS.map(({ label, color }, i) => counts[i] > 0 && <div key={label} className={`${color} rounded-full min-w-1`} style={{ flexGrow: counts[i], flexBasis: 0 }} />)}
      </div>
      <ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
        {PARTS.map(({ label, color }, i) => (
          <li key={label} className="py-2 flex items-center gap-3 text-base">
            <span className={`w-3 h-3 rounded ${color}`} />
            <span className="flex-1 text-gray-600 dark:text-gray-300">{label}</span>
            <span className="font-semibold tabular-nums text-gray-900 dark:text-white">{counts[i]}</span>
            <span className="w-12 text-right text-sm tabular-nums text-gray-500 dark:text-gray-400">
              {total > 0 ? Math.round((counts[i] / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
