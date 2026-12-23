"use client";
import { createWorkRequest } from "@/src/lib/actions/create-work-request";
import { Button } from "@/src/components/ui/button";
import { Card } from "@/src/components/ui/card";
import { ErrorMessage } from "@/src/components/ui/error-message";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { TextField } from "@/src/components/ui/text-field";
import { TextArea } from "@/src/components/ui/text-area";

interface WorkRequestProps {
  onClose: () => void;
  onSubmitted: () => void;
}

export default function WorkRequest({ onClose, onSubmitted }: WorkRequestProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // the first submit asks for confirmation, the second one sends the request
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    // read the form now, so edits made while confirming are included
    const formData = new FormData(e.currentTarget);
    setIsSubmitting(true);
    setError("");

    try {
      const response = await createWorkRequest(formData);
      if (response.ok) {
        router.refresh();
        onSubmitted();
      } else {
        setError(response.error);
      }
    } catch (error) {
      console.error("Error submitting work request:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold">Work Request</h2>
          <Button
            variant="secondary"
            onClick={() => {
              onClose();
            }}
          >
            Close
          </Button>
        </div>
        <TextField label="Title" name="title" type="text" required />
        <TextArea
          label="Description"
          name="description"
          placeholder="e.g. I'd like to update the homepage layout, replace the current banner image, and add a call-to-action button."
          required
        />
        <ErrorMessage message={error} />
        {showConfirmation ? (
          <div className="flex flex-col gap-4 border-t border-border pt-5">
            <p>Are you sure you want to submit this work request?</p>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Confirm Submission"}
              </Button>
              <Button variant="secondary" onClick={() => setShowConfirmation(false)}>
                Go Back
              </Button>
            </div>
          </div>
        ) : (
          <Button type="submit">Submit Request</Button>
        )}
      </form>
    </Card>
  );
}
