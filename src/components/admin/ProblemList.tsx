// The rows of an Excel file that could not be used
export default function ProblemList({ problems }: { problems: string[] }) {
  return (
    <ul className="max-h-72 overflow-y-auto divide-y divide-gray-200 dark:divide-gray-800 text-base text-red-700 dark:text-red-400">
      {problems.map((problem, index) => (
        <li key={index} className="py-2 break-words">{problem}</li>
      ))}
    </ul>
  );
}
