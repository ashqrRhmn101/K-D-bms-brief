export default function AdminLoading() {
  return (
    <div className="space-y-4 animate-pulse" role="status" aria-label="Loading">
      <div className="h-8 w-52 rounded-lg bg-[#e4ece5]" />
      <div className="h-4 w-80 max-w-full rounded bg-[#ebf1ec]" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-24 rounded-xl border border-[#e0e9e1] bg-white p-4">
            <div className="h-3 w-24 rounded bg-[#eaf0eb]" />
            <div className="mt-4 h-6 w-28 rounded bg-[#dfe8e0]" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-xl border border-[#e0e9e1] bg-white" />
    </div>
  );
}
