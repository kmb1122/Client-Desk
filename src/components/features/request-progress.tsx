import { WorkRequestStatus } from "@/src/types/work-request";

const steps: { label: string; statuses: WorkRequestStatus[] }[] = [
  { label: "Requested", statuses: [WorkRequestStatus.Open] },
  {
    label: "Proposal",
    statuses: [
      WorkRequestStatus.AwaitingApproval,
      WorkRequestStatus.ChangeRequested,
    ],
  },
  { label: "Approved", statuses: [WorkRequestStatus.Approved] },
  { label: "In Progress", statuses: [WorkRequestStatus.InProgress] },
  { label: "Completed", statuses: [WorkRequestStatus.Completed] },
];

interface RequestProgressProps {
  status: WorkRequestStatus;
}

// shows how far a request has come; declined requests have left this path, so they show nothing
export function RequestProgress({ status }: RequestProgressProps) {
  const currentIndex = steps.findIndex((step) => step.statuses.includes(status));
  if (currentIndex === -1) return null;

  return (
    <ol aria-label="Request progress" className="flex gap-1.5">
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex;
        const barColor = isCurrent
          ? "bg-accent"
          : index < currentIndex
            ? "bg-primary"
            : "bg-border";
        return (
          <li
            key={step.label}
            aria-current={isCurrent ? "step" : undefined}
            className="flex min-w-0 flex-1 flex-col gap-2"
          >
            <span aria-hidden="true" className={`h-1.5 rounded-full ${barColor}`} />
            <span
              className={`text-xs ${isCurrent ? "font-bold text-foreground" : "text-muted"}`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
