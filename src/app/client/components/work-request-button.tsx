"use client";
import WorkRequest from "./work-request";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";

export default function WorkRequestButton() {
  const [showForm, setShowForm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <>
      {!showForm && (
        <Button
          type="button"
          onClick={() => {
            setIsSubmitted(false);
            setShowForm(true);
          }}
        >
          Submit a Work Request
        </Button>
      )}
      {showForm && (
        <WorkRequest
          onClose={() => setShowForm(false)}
          onSubmitted={() => {
            setShowForm(false);
            setIsSubmitted(true);
          }}
        />
      )}
      {isSubmitted && (
        <p role="status" className="text-success">
          Your work request was submitted.
        </p>
      )}
    </>
  );
}
