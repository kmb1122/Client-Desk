import {z} from "zod";

export const WorkRequestSchema = z.object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
})

// "today" can still be yesterday's UTC date, so allow one day of leeway
function isTodayOrLater(date: string): boolean {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return date >= yesterday.toISOString().slice(0, 10);
}

export const ProposalSchema = z.object({
  description: z.string().trim().min(1, "Describe the work you're proposing"),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter a valid price, such as 250 or 99.50"),
  estimatedCompletionDate: z.iso
    .date("Enter a valid completion date")
    .refine(isTodayOrLater, "The completion date can't be in the past"),
});

export const DeclineSchema = z.object({
  reason: z.string().trim().min(1, "Give a reason for declining"),
});

export const ChangeRequestSchema = z.object({
  note: z.string().trim().min(1, "Describe the changes you'd like"),
});
