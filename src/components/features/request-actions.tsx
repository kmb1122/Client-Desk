"use client";

import { useState } from "react";
import {
  approveProposal,
  completeWork,
  declineRequest,
  requestProposalChanges,
  sendProposal,
  startWork,
} from "@/src/lib/actions/update-request-status";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { Section } from "@/src/components/ui/section";
import { TextArea } from "@/src/components/ui/text-area";
import { TextField } from "@/src/components/ui/text-field";
import type { ActionResult } from "@/src/types/action-result";
import { Role } from "@/src/types/role";
import { WorkRequestStatus, type Proposal } from "@/src/types/work-request";

interface RequestActionsProps {
  role: Role;
  workRequestId: string;
  status: WorkRequestStatus;
  proposal?: Proposal;
}

interface RequestAction {
  label: string;
  // set for actions that turn the work down, so confirming looks different
  isDanger?: boolean;
  // what the user fills in or confirms before the action runs
  content: React.ReactNode;
  run: (formData: FormData) => Promise<ActionResult<WorkRequestStatus>>;
}

// the actions this user can take next; the server checks the same rules again
function getActions({
  role,
  workRequestId,
  status,
  proposal,
}: RequestActionsProps): RequestAction[] {
  if (role === Role.Developer) {
    switch (status) {
      case WorkRequestStatus.Open:
      case WorkRequestStatus.ChangeRequested:
        return [
          {
            label: proposal ? "Send Revised Proposal" : "Send Proposal",
            content: (
              <>
                <TextArea
                  label="What you'll do"
                  name="description"
                  defaultValue={proposal?.description}
                  required
                />
                <TextField
                  label="Price (USD)"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={
                    proposal && (proposal.priceCents / 100).toFixed(2)
                  }
                  required
                />
                <TextField
                  label="Estimated completion date"
                  name="estimatedCompletionDate"
                  type="date"
                  defaultValue={proposal?.estimatedCompletionDate}
                  required
                />
              </>
            ),
            run: (formData) => sendProposal(workRequestId, formData),
          },
          {
            label: "Decline Request",
            isDanger: true,
            content: (
              <TextArea label="Reason for declining" name="reason" required />
            ),
            run: (formData) => declineRequest(workRequestId, formData),
          },
        ];
      case WorkRequestStatus.Approved:
        return [
          {
            label: "Start Work",
            content: <p>Let your client know that work has started?</p>,
            run: () => startWork(workRequestId),
          },
        ];
      case WorkRequestStatus.InProgress:
        return [
          {
            label: "Mark as Completed",
            content: <p>Mark this request as completed? This can&apos;t be undone.</p>,
            run: () => completeWork(workRequestId),
          },
        ];
    }
  }

  if (
    role === Role.Client &&
    status === WorkRequestStatus.AwaitingApproval &&
    proposal
  ) {
    return [
      {
        label: "Approve Proposal",
        content: (
          <p>
            Approve this proposal, including its price and completion date? This
            can&apos;t be undone.
          </p>
        ),
        run: () => approveProposal(workRequestId, proposal.id),
      },
      {
        label: "Request Changes",
        content: (
          <TextArea label="What would you like changed?" name="note" required />
        ),
        run: (formData) =>
          requestProposalChanges(workRequestId, proposal.id, formData),
      },
    ];
  }

  return [];
}

export function RequestActions(props: RequestActionsProps) {
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const actions = getActions(props);
  if (actions.length === 0) return null;
  const openAction = actions.find((action) => action.label === openLabel);

  function toggleAction(label: string | null) {
    setError(null);
    setOpenLabel(label);
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!openAction) return;
    setError(null);
    setLoading(true);
    try {
      const result = await openAction.run(new FormData(event.currentTarget));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpenLabel(null);
    } catch {
      setError("We couldn't update this request. Please try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section title="Next Step">
      {openAction ? (
        <Card>
          <form
            key={openAction.label}
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
          >
            <h3 className="font-medium">{openAction.label}</h3>
            {openAction.content}
            <ErrorMessage message={error} />
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                variant={openAction.isDanger ? "danger" : "primary"}
                disabled={loading}
              >
                {loading ? "Saving..." : openAction.label}
              </Button>
              <Button
                variant="secondary"
                onClick={() => toggleAction(null)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <div className="flex flex-wrap gap-3">
          {/* the first action moves the request forward, so it stands out */}
          {actions.map((action, index) => (
            <Button
              key={action.label}
              variant={index === 0 ? "primary" : "secondary"}
              onClick={() => toggleAction(action.label)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      )}
    </Section>
  );
}
