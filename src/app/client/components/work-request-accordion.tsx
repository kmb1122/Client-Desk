"use client";

import { useState } from "react";
import Link from "next/link";
import type { WorkRequestStatus } from "@/src/types/work-request";
import { requestStatusLabel } from "@/src/lib/data/request-status-label";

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

  return (
    <div className="bg-background border-foreground border-2 p-4 rounded-lg mb-4 text-foreground flex justify-between items-start text-left">
      <div className="flex min-w-0 flex-col w-full">
        <div className="flex justify-between items-center">
          <Link href={`/client/requests/${request.id}`} prefetch={false} className="hover:underline">
            <h2 className="text-xl font-bold">{request.title}</h2>
          </Link>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex justify-between items-center"
          >
            <span className="group flex items-center gap-5 overflow-hidden cursor-pointer">
              <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                {isOpen ? "-" : "+"}
              </span>
              <span className="max-w-0 -translate-x-2 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-20 group-hover:fade-in">
                {isOpen ? "Collapse" : "Expand"}
              </span>
            </span>
          </button>
        </div>
        {/* animating the grid row fits any content height, so long descriptions aren't cut off */}
        <div
          className={`grid transition-all duration-300 ease-in-out ${
            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-w-0 overflow-hidden">
            <p className="mt-2 wrap-break-word text-primary">{request.description}</p>

            <p className="mt-2">
              Status: <span className="text-success">{requestStatusLabel(request.status)}</span>
            </p>

            <div>
              <p>
                Submitted at:{" "}
                {new Date(request.submittedAt).toLocaleDateString("en-us", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
