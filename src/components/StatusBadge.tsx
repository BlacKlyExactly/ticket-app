import { Badge } from "@/components/ui/badge";
import { TicketStatus } from "@/lib/types";

const statusConfig: Record<TicketStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  open: { label: "Otwarte", variant: "default" },
  in_progress: { label: "W toku", variant: "secondary" },
  resolved: { label: "Rozwiązane", variant: "outline" },
  closed: { label: "Zamknięte", variant: "outline" },
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
