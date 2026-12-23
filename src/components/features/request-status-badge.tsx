import { Badge, type BadgeTone } from "@/src/components/ui/badge";
import { requestStatusLabel } from "@/src/lib/data/request-status-label";
import { WorkRequestStatus } from "@/src/types/work-request";

const statusTones: Record<WorkRequestStatus, BadgeTone> = {
  [WorkRequestStatus.Open]: "info",
  [WorkRequestStatus.AwaitingApproval]: "warning",
  [WorkRequestStatus.ChangeRequested]: "warning",
  [WorkRequestStatus.Approved]: "success",
  [WorkRequestStatus.InProgress]: "progress",
  [WorkRequestStatus.Completed]: "success",
  [WorkRequestStatus.Declined]: "error",
};

interface RequestStatusBadgeProps {
  status: WorkRequestStatus;
}

export function RequestStatusBadge({ status }: RequestStatusBadgeProps) {
  return <Badge tone={statusTones[status]}>{requestStatusLabel(status)}</Badge>;
}
