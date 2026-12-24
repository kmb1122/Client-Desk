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

// the smallest and largest card payments Stripe accepts in US dollars
export const MIN_PAYMENT_CENTS = 50;
const MAX_PAYMENT_CENTS = 99999999;

function isPayable(price: string): boolean {
  const cents = Math.round(Number(price) * 100);
  // free work is fine, since it never reaches Stripe
  return cents === 0 || (cents >= MIN_PAYMENT_CENTS && cents <= MAX_PAYMENT_CENTS);
}

export const ProposalSchema = z.object({
  description: z.string().trim().min(1, "Describe the work you're proposing"),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter a valid price, such as 250 or 99.50")
    .refine(isPayable, "Enter 0 for free work, or a price from $0.50 to $999,999.99"),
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
