import { RequestProgress } from "@/src/components/features/request-progress";
import { RequestStatusBadge } from "@/src/components/features/request-status-badge";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { Detail, DetailList } from "@/src/components/ui/detail-list";
import { Logo } from "@/src/components/ui/logo";
import { WorkRequestStatus } from "@/src/types/work-request";

const steps = [
  {
    title: "Your client sends a request",
    text: "They describe the work from their own dashboard.",
  },
  {
    title: "You reply with a proposal",
    text: "Set out the work, the price, and a completion date.",
  },
  {
    title: "They approve and you start",
    text: "Both of you can follow the status and leave comments.",
  },
];

export default async function Home() {
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Logo />
          <Button href="/auth/login" variant="secondary">
            Sign In
          </Button>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-14 px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Every client request, from first ask to finished work
            </h1>
            <p className="max-w-prose text-lg text-muted">
              ClientDesk is where developers manage client requests: agree the
              work, the price, and the date in one place.
            </p>
            <Button href="/developer/registration">Developer Registration</Button>
          </div>
          <figure className="flex min-w-0 flex-col gap-3">
            <Card>
              <div className="flex flex-col gap-6 sm:p-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="text-lg font-bold">Update the homepage banner</p>
                  <RequestStatusBadge status={WorkRequestStatus.InProgress} />
                </div>
                <RequestProgress status={WorkRequestStatus.InProgress} />
                <DetailList>
                  <Detail label="Price">$450.00</Detail>
                  <Detail label="Estimated completion">Mar 14</Detail>
                </DetailList>
              </div>
            </Card>
            <figcaption className="text-sm text-muted">
              An example request, as you and your client would see it.
            </figcaption>
          </figure>
        </div>
        <ol className="grid gap-6 border-t border-border pt-8 sm:grid-cols-3 sm:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span aria-hidden="true" className="font-bold text-primary">
                {index + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-medium">{step.title}</h2>
                <p className="text-sm text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
