import { Badge, type BadgeTone } from "@/src/components/ui/badge";

const statusTones: Record<string, BadgeTone> = {
  invited: "warning",
  active: "success",
};

interface ClientStatusBadgeProps {
  status: string;
}

export function ClientStatusBadge({ status }: ClientStatusBadgeProps) {
  return (
    <Badge tone={statusTones[status] ?? "neutral"}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
}
