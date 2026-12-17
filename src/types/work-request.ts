export enum WorkRequestStatus {
  Open = "open",
  AwaitingApproval = "awaiting_approval",
  Declined = "declined",
  ChangeRequested = "change_requested",
  Approved = "approved",
  InProgress = "in_progress",
  Completed = "completed"
}
export const statusGroups = {
  current: [
    WorkRequestStatus.Open,
    WorkRequestStatus.AwaitingApproval,
    WorkRequestStatus.ChangeRequested,
    WorkRequestStatus.Approved,
    WorkRequestStatus.InProgress,
  ],
  past: [
    WorkRequestStatus.Completed,
    WorkRequestStatus.Declined,
  ],
} as const;

export type RequestGroup = keyof typeof statusGroups;

export type Proposal = {
  // changes every time a proposal is sent, so a client can't approve an outdated one
  id: string;
  description: string;
  priceCents: number;
  // calendar date (YYYY-MM-DD), so it reads the same in every time zone
  estimatedCompletionDate: string;
};

export type WorkRequest = {
  developerId: string;
  clientId: string;
  title: string;
  description: string;
  status: WorkRequestStatus;
  proposal?: Proposal;
  // the client's note from the last time they asked for changes
  changeRequestNote?: string;
  declineReason?: string;
  submittedAt: Date;
  updatedAt: Date;
};
