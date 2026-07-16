import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";

type ResourceShellProps = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  columns: string[];
  children?: ReactNode;
};

export function ResourceShell({
  title,
  description,
  emptyTitle,
  emptyDescription,
  columns,
  children,
}: ResourceShellProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button>
            <Plus size={17} aria-hidden="true" />
            New
          </Button>
        }
      />

      <section className="rounded-md border border-[#dbe3e6] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[#e4eaec] bg-[#f3f6f7] text-[#52616b]">
              <tr>
                {columns.map((column) => (
                  <th className="px-4 py-3 font-medium" key={column}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      </section>

      <EmptyState title={emptyTitle} description={emptyDescription} />
    </div>
  );
}
