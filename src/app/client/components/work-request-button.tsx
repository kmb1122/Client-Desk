"use client";
import WorkRequest from "./work-request";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { SuccessMessage } from "@/src/components/ui/success-message";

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
        <SuccessMessage>Your work request was submitted.</SuccessMessage>
      )}
    </>
  );
}
