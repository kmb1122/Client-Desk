"use client";

import { useState } from "react";
import Link from "next/link";
import type { WorkRequestStatus } from "@/src/types/work-request";
import { RequestStatusBadge } from "@/src/components/features/request-status-badge";
import { Card } from "@/src/components/ui/card";

interface WorkRequestAccordionProps {
  request: {
    id: string;
    title: string;
    description: string;
    status: WorkRequestStatus;
    submittedAt: string;
  };
};

export default function WorkRequestAccordion({
  request,
}: WorkRequestAccordionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const descriptionId = `request-${request.id}-description`;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h3 className="min-w-0 font-medium wrap-anywhere">
          <Link
            href={`/client/requests/${request.id}`}
            prefetch={false}
            className="rounded-sm hover:text-primary hover:underline"
          >
            {request.title}
          </Link>
        </h3>
        <RequestStatusBadge status={request.status} />
      </div>
      {/* animating the grid row fits any content height, so long descriptions aren't cut off */}
      <div
        id={descriptionId}
        className={`grid transition-all duration-300 ease-in-out motion-reduce:transition-none ${
          isOpen
            ? "visible grid-rows-[1fr] opacity-100"
            : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-w-0 overflow-hidden">
          <p className="pt-3 whitespace-pre-wrap wrap-anywhere">
            {request.description}
          </p>
        </div>
      </div>
      <div className="mt-1 -mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm text-muted">
          Submitted{" "}
          {new Date(request.submittedAt).toLocaleDateString("en-us", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={descriptionId}
          aria-label={`${isOpen ? "Hide" : "Show"} description of ${request.title}`}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm text-sm font-medium text-primary hover:text-primary-hover"
        >
          {isOpen ? "Hide description" : "Show description"}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className={`size-4 fill-none stroke-current stroke-2 transition-transform motion-reduce:transition-none ${
              isOpen ? "rotate-180" : ""
            }`}
          >
            <path d="m3 6 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </Card>
  );
}
