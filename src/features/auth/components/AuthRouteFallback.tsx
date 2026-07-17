import { LoaderCircle } from "lucide-react";

export function AuthRouteFallback() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f8] px-4">
      <div className="flex items-center gap-3 rounded-md border border-[#dbe3e6] bg-white px-4 py-3 text-sm font-medium text-[#34434c] shadow-sm">
        <LoaderCircle className="animate-spin text-[#1f7a6d]" size={18} aria-hidden="true" />
        Loading session
      </div>
    </main>
  );
}
