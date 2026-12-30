// Placeholder rows while a list loads for the first time
export default function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-24 rounded-[1.25rem] skeleton" />
      ))}
    </div>
  );
}
