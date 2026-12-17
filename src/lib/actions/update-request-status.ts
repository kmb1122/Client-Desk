"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { adminDb } from "@/src/lib/firebase/admin";
import { requireClientId } from "@/src/lib/access-checks/require-client-id";
import { requireDeveloperId } from "@/src/lib/access-checks/require-developer-id";
import {
  ChangeRequestSchema,
  DeclineSchema,
  ProposalSchema,
} from "@/src/lib/validation/work-request";
import type { ActionResult } from "@/src/types/action-result";
import { Role } from "@/src/types/role";
import { WorkRequestStatus, type WorkRequest } from "@/src/types/work-request";

interface StatusChange {
  workRequestId: string;
  // who is allowed to make this change
  role: Role;
  // the statuses this change can be made from
  from: WorkRequestStatus[];
  to: WorkRequestStatus;
  // the proposal the client was looking at when they responded
  proposalId?: string;
  fields?: Partial<
    Pick<WorkRequest, "proposal" | "changeRequestNote" | "declineReason">
  >;
}

// Not exported, so it can't be called from the browser. Every status change goes
// through here, so the ownership and status checks can't be skipped.
async function changeStatus({
  workRequestId,
  role,
  from,
  to,
  proposalId,
  fields,
}: StatusChange): Promise<ActionResult<WorkRequestStatus>> {
  if (
    typeof workRequestId !== "string" ||
    !workRequestId.trim() ||
    workRequestId.includes("/")
  ) {
    return { ok: false, error: "A valid work request is required" };
  }

  try {
    const isDeveloper = role === Role.Developer;
    const userResult = isDeveloper
      ? await requireDeveloperId()
      : await requireClientId();
    if (!userResult.ok) {
      return {
        ok: false,
        error: `You must be signed in as a ${role} to do this`,
      };
    }

    const requestRef = adminDb.collection("workRequests").doc(workRequestId);

    // a transaction, so two changes at the same time can't both go through
    const result = await adminDb.runTransaction(
      async (transaction): Promise<ActionResult<WorkRequestStatus>> => {
        const request = (await transaction.get(requestRef)).data();
        const ownerId = isDeveloper ? request?.developerId : request?.clientId;
        if (!request || ownerId !== userResult.data) {
          return { ok: false, error: "Work request not found" };
        }

        if (
          !from.includes(request.status) ||
          (role === Role.Client && request.proposal?.id !== proposalId)
        ) {
          return {
            ok: false,
            error:
              "This request has changed since you opened it. Please refresh the page",
          };
        }

        transaction.update(requestRef, {
          ...fields,
          status: to,
          updatedAt: new Date(),
        });
        return { ok: true, data: to };
      },
    );

    if (result.ok) {
      revalidatePath(`/client/requests/${workRequestId}`);
      revalidatePath(`/developer/requests/${workRequestId}`);
      revalidatePath("/client/dashboard");
      revalidatePath("/developer/dashboard");
    }
    return result;
  } catch (error) {
    console.error("Failed to update work request status:", error);
    return { ok: false, error: "We couldn't update this request. Please try again" };
  }
}

export async function sendProposal(
  workRequestId: string,
  formData: FormData,
): Promise<ActionResult<WorkRequestStatus>> {
  const parsed = ProposalSchema.safeParse({
    description: formData.get("description"),
    price: formData.get("price"),
    estimatedCompletionDate: formData.get("estimatedCompletionDate"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }
  const { description, price, estimatedCompletionDate } = parsed.data;

  return changeStatus({
    workRequestId,
    role: Role.Developer,
    from: [WorkRequestStatus.Open, WorkRequestStatus.ChangeRequested],
    to: WorkRequestStatus.AwaitingApproval,
    fields: {
      proposal: {
        id: randomUUID(),
        description,
        priceCents: Math.round(Number(price) * 100),
        estimatedCompletionDate,
      },
    },
  });
}

export async function declineRequest(
  workRequestId: string,
  formData: FormData,
): Promise<ActionResult<WorkRequestStatus>> {
  const parsed = DeclineSchema.safeParse({ reason: formData.get("reason") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  return changeStatus({
    workRequestId,
    role: Role.Developer,
    from: [WorkRequestStatus.Open, WorkRequestStatus.ChangeRequested],
    to: WorkRequestStatus.Declined,
    fields: { declineReason: parsed.data.reason },
  });
}

export async function approveProposal(
  workRequestId: string,
  proposalId: string,
): Promise<ActionResult<WorkRequestStatus>> {
  return changeStatus({
    workRequestId,
    role: Role.Client,
    from: [WorkRequestStatus.AwaitingApproval],
    to: WorkRequestStatus.Approved,
    proposalId,
  });
}

export async function requestProposalChanges(
  workRequestId: string,
  proposalId: string,
  formData: FormData,
): Promise<ActionResult<WorkRequestStatus>> {
  const parsed = ChangeRequestSchema.safeParse({ note: formData.get("note") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  return changeStatus({
    workRequestId,
    role: Role.Client,
    from: [WorkRequestStatus.AwaitingApproval],
    to: WorkRequestStatus.ChangeRequested,
    proposalId,
    fields: { changeRequestNote: parsed.data.note },
  });
}

export async function startWork(
  workRequestId: string,
): Promise<ActionResult<WorkRequestStatus>> {
  return changeStatus({
    workRequestId,
    role: Role.Developer,
    from: [WorkRequestStatus.Approved],
    to: WorkRequestStatus.InProgress,
  });
}

export async function completeWork(
  workRequestId: string,
): Promise<ActionResult<WorkRequestStatus>> {
  return changeStatus({
    workRequestId,
    role: Role.Developer,
    from: [WorkRequestStatus.InProgress],
    to: WorkRequestStatus.Completed,
  });
}
