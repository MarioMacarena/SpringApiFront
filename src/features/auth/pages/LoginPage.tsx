import { Hotel } from "lucide-react";
import { LoginForm } from "@/features/auth/components/LoginForm";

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

        <LoginForm />
      </section>
    </main>
  );
}
