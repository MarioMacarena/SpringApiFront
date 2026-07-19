import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { EmptyState } from "@/shared/components/EmptyState";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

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
        <TableContainer>
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow className="border-t-0">
                {columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>{children}</TableBody>
          </Table>
        </TableContainer>
      </section>

      <EmptyState title={emptyTitle} description={emptyDescription} />
    </div>
  );
}
