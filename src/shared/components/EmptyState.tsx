import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <section className="flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-[#cbd5d9] bg-white p-5 text-center sm:p-8">
      <h2 className="text-lg font-semibold text-[#172026]">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-[#667782]">{description}</p>
      {action ? (
        <div className="mt-5 w-full sm:w-auto [&_[data-slot=button]]:w-full sm:[&_[data-slot=button]]:w-auto">
          {action}
        </div>
      ) : null}
    </section>
  );
}
