export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4" role="status">
        <div className="w-8 h-8 border-2 border-brand-red/30 border-t-brand-red rounded-full motion-safe:animate-spin" aria-hidden="true" />
        <p className="text-sm text-brand-grey">Loading...</p>
      </div>
    </div>
  );
}
