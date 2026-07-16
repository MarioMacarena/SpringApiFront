import { Hotel } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f7f8] px-4 py-10">
      <section className="w-full max-w-sm rounded-md border border-[#dbe3e6] bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#1f7a6d] text-white">
            <Hotel size={21} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-[#172026]">Hotel Admin</h1>
            <p className="text-sm text-[#667782]">Sign in to continue</p>
          </div>
        </div>

        <form className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Email</span>
            <input
              className="h-10 w-full rounded-md border border-[#cbd5d9] px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15"
              defaultValue="admin@example.com"
              type="email"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-medium text-[#34434c]">Password</span>
            <input
              className="h-10 w-full rounded-md border border-[#cbd5d9] px-3 text-sm outline-none transition focus:border-[#1f7a6d] focus:ring-2 focus:ring-[#1f7a6d]/15"
              defaultValue="Admin12345"
              type="password"
            />
          </label>

          <Button className="w-full" type="submit">
            Sign in
          </Button>
        </form>
      </section>
    </main>
  );
}
