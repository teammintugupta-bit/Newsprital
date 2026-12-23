export function StorageWarningBanner() {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-sm px-4 py-3">
      Permanent file storage (Vercel Blob) isn&apos;t set up yet, so uploaded files may disappear after the next
      deploy. Contact the developer to fix this permanently.
    </div>
  );
}
