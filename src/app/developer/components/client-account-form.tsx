"use client";

import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { PageContainer } from "@/src/components/ui/page-container";
import { PageHeader } from "@/src/components/ui/page-header";
import { SuccessMessage } from "@/src/components/ui/success-message";
import { TextField } from "@/src/components/ui/text-field";
import { TextLink } from "@/src/components/ui/text-link";
import { createClientInvitation } from "@/src/lib/actions/create-client-invitations";
import { resendClientInvitation } from "@/src/lib/actions/resend-client-invitation";
import {
  buildInvitationMessage,
  type Invitation,
} from "@/src/lib/actions/client-invitation-shared";

export function ClientAccountForm() {
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [message, setMessage] = useState("");
  const [registrationLink, setRegistrationLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [mode, setMode] = useState<"create" | "resend">("create");

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "create") {
        const result = await createClientInvitation(
          new FormData(event.currentTarget),
        );

        if (!result.ok) {
          setError(result.error);
          return;
        }

        const { link, message } = buildInvitationMessage(
          result.data,
          window.location.origin,
        );

        setInvitation(result.data);
        setRegistrationLink(link);
        setMessage(message);
      } else {
        const result = await resendClientInvitation(clientEmail);

        if (!result.ok) {
          setError(result.error);
          return;
        }

        const { link, message } = buildInvitationMessage(
          result.data,
          window.location.origin,
        );

        setInvitation(result.data);
        setRegistrationLink(link);
        setMessage(message);
      }
    } catch {
      setError("We couldn't process the request. Please try again");
    } finally {
      setLoading(false);
    }
  }

  async function copyValue(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setError(
        "Clipboard access is unavailable. Please copy the text manually",
      );
    }
  }

  function resetForm() {
    setInvitation(null);
    setMessage("");
    setRegistrationLink("");
    setError(null);
    setCopied(null);
    setClientName("");
    setClientEmail("");
  }

  return (
    <PageContainer size="wide">
      <PageHeader
        title={mode === "create" ? "Create Client Account" : "Resend Invitation"}
        description="You'll get a registration message to copy into an email to your client."
      />
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-start">
        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {mode === "create" && (
              <TextField
                label="Client Full Name"
                name="name"
                required
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
              />
            )}

            <TextField
              label="Client Email"
              name="email"
              type="email"
              required
              value={clientEmail}
              onChange={(event) => setClientEmail(event.target.value)}
            />

            <ErrorMessage message={error} />

            {mode === "create" && !invitation && (
              <Button type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create Client Account"}
              </Button>
            )}

            {mode === "resend" && !invitation && (
              <Button type="submit" disabled={loading}>
                {loading ? "Resending..." : "Resend Invitation"}
              </Button>
            )}

            {mode === "resend" && !invitation && (
              <p className="text-sm text-muted">
                Want to create a new client instead?{" "}
                <TextLink onClick={() => setMode("create")}>
                  Back to Create Client Account
                </TextLink>
              </p>
            )}

            {invitation && (
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setMode("create");
                  }}
                >
                  Create Another Account
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => {
                    resetForm();
                    setMode("resend");
                  }}
                >
                  Resend an Invitation
                </Button>
              </div>
            )}

            {mode === "create" && !invitation && (
              <p className="text-sm text-muted">
                Need to resend an invitation?{" "}
                <TextLink onClick={() => setMode("resend")}>
                  Resend Invitation
                </TextLink>
              </p>
            )}
          </form>
        </Card>

        {loading && (
          <div
            role="status"
            aria-live="polite"
            aria-label="Creating client account"
            className="flex items-center justify-center py-10"
          >
            <span
              aria-hidden="true"
              className="size-10 animate-spin rounded-full border-4 border-border border-t-primary motion-reduce:animate-none"
            />
          </div>
        )}

        {invitation && !loading && (
          <Card>
            <section aria-label="Registration message" className="flex flex-col gap-5">
              <h2 className="text-lg font-bold">Registration Message</h2>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="client-email" className="text-sm font-medium">
                  To
                </label>
                <div className="flex gap-2">
                  <input
                    id="client-email"
                    value={invitation.clientEmail}
                    readOnly
                    className="min-w-0 flex-1"
                  />
                  <Button
                    variant="secondary"
                    onClick={() => copyValue(invitation.clientEmail, "Email")}
                  >
                    Copy
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email-subject" className="text-sm font-medium">
                  Subject
                </label>
                <div className="flex gap-2">
                  <input
                    id="email-subject"
                    value="ClientDesk Account Registration"
                    readOnly
                    className="min-w-0 flex-1"
                  />
                  <Button
                    variant="secondary"
                    onClick={() =>
                      copyValue("ClientDesk Account Registration", "Subject")
                    }
                  >
                    Copy
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email-message" className="text-sm font-medium">
                  Message
                </label>
                <textarea
                  id="email-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={10}
                  className="w-full resize-y"
                />
                <Button onClick={() => copyValue(message, "Message")}>
                  Copy Message
                </Button>
              </div>
              {copied && (
                <SuccessMessage>{copied} copied</SuccessMessage>
              )}
              <p className="break-all text-sm text-muted">
                Registration link: {registrationLink}
              </p>
            </section>
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
