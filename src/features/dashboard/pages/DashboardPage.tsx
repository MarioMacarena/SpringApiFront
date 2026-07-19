import { BedDouble, Building2, CalendarCheck, MessageSquareText } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { PageHeader } from "@/shared/components/PageHeader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";

const metrics = [
  { label: "Hotels", value: "0", icon: Building2, badgeClass: "bg-[#edf1f2] text-[#52616b]" },
  { label: "Rooms", value: "0", icon: BedDouble, badgeClass: "bg-[#dff3ea] text-[#176348]" },
  {
    label: "Bookings",
    value: "0",
    icon: CalendarCheck,
    badgeClass: "bg-[#fff3d6] text-[#7a5400]",
  },
  { label: "Reviews", value: "0", icon: MessageSquareText, badgeClass: "bg-[#edf1f2] text-[#52616b]" },
] as const;

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Operational snapshot for the hotel booking API."
        actions={<Badge className="bg-[#dff3ea] text-[#176348]">API ready</Badge>}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm"
              key={metric.label}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#667782]">{metric.label}</span>
                <span className="flex size-9 items-center justify-center rounded-md bg-[#edf2f2] text-[#1f7a6d]">
                  <Icon size={18} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-5 text-3xl font-semibold text-[#172026]">{metric.value}</p>
              <Badge className={metric.badgeClass}>
                Pending integration
              </Badge>
            </article>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <article className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#172026]">Recent bookings</h2>
          <div className="mt-4 overflow-hidden rounded-md border border-[#e4eaec]">
            <Table>
              <TableHeader className="border-b-0">
                <TableRow className="border-t-0">
                  <TableHead>Guest</TableHead>
                  <TableHead>Hotel</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="py-6 text-[#667782]" colSpan={3}>
                    No bookings loaded yet.
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </article>

        <article className="rounded-md border border-[#dbe3e6] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-[#172026]">Polish checklist</h2>
          <ul className="mt-4 space-y-3 text-sm text-[#52616b]">
            <li>Review responsive behavior across admin pages.</li>
            <li>Document backend and frontend startup in the README.</li>
            <li>Optionally split routes to reduce the production bundle.</li>
          </ul>
        </article>
      </section>
    </div>
  );
}
