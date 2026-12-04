import { company } from "@/features/payments/lib/company";
import type { EmailTemplate } from "@/types/notification";

export const placeholders = [
  { key: "customerName", description: "The customer's full name", sample: "Jane Doe" },
  { key: "bookingId", description: "The booking reference", sample: "BK-1001" },
  { key: "tourName", description: "The tour's name", sample: "Angkor Sunrise Tour" },
  { key: "travelDate", description: "The travel date", sample: "Nov 12, 2026" },
  { key: "travelers", description: "Adults and children", sample: "2 adults, 1 child" },
  { key: "total", description: "The booking total", sample: "$420" },
  { key: "refundAmount", description: "The amount refunded", sample: "$100" },
  { key: "companyName", description: "Your company name", sample: company.name },
];

const sampleData: Record<string, string> = Object.fromEntries(placeholders.map((p) => [p.key, p.sample]));

const TOKEN = /\{\{\s*(\w+)\s*\}\}/g;

/** Fills the placeholders in with sample values for the preview. Unknown ones are left as they are. */
export function renderTemplate(text: string): string {
  return text.replace(TOKEN, (match, key: string) => sampleData[key] ?? match);
}

export function unknownPlaceholders(text: string): string[] {
  const keys = [...text.matchAll(TOKEN)].map((m) => m[1]);
  return [...new Set(keys.filter((key) => !placeholders.some((p) => p.key === key)))];
}

export const defaultTemplates: Omit<EmailTemplate, "customized">[] = [
  {
    id: "booking_confirmed",
    name: "Booking confirmed",
    event: "Sent when you confirm a booking",
    subject: "Your booking {{bookingId}} is confirmed",
    body: "Hi {{customerName}},\n\nGood news: your booking {{bookingId}} for {{tourName}} on {{travelDate}} is confirmed for {{travelers}}.\n\nTotal paid: {{total}}.\n\nSee you soon,\n{{companyName}}",
  },
  {
    id: "booking_cancelled",
    name: "Booking cancelled",
    event: "Sent when a booking is cancelled",
    subject: "Your booking {{bookingId}} was cancelled",
    body: "Hi {{customerName}},\n\nYour booking {{bookingId}} for {{tourName}} on {{travelDate}} has been cancelled. If you paid, we will refund you as soon as possible.\n\nIf this wasn't expected, just reply to this email.\n\n{{companyName}}",
  },
  {
    id: "payment_received",
    name: "Payment received",
    event: "Sent when a payment is verified",
    subject: "We received your payment for {{bookingId}}",
    body: "Hi {{customerName}},\n\nThank you. We received {{total}} for booking {{bookingId}} ({{tourName}}).\n\n{{companyName}}",
  },
  {
    id: "payment_failed",
    name: "Payment failed",
    event: "Sent when a payment doesn't go through",
    subject: "Your payment for {{bookingId}} didn't go through",
    body: "Hi {{customerName}},\n\nWe couldn't process your payment of {{total}} for booking {{bookingId}}. Please try again, or reply to this email and we will help.\n\n{{companyName}}",
  },
  {
    id: "refund_issued",
    name: "Refund issued",
    event: "Sent when you refund a payment",
    subject: "Your refund for {{bookingId}}",
    body: "Hi {{customerName}},\n\nWe have refunded {{refundAmount}} for booking {{bookingId}}. It can take a few days to appear on your statement.\n\n{{companyName}}",
  },
  {
    id: "review_request",
    name: "Review request",
    event: "Sent after a trip is completed",
    subject: "How was {{tourName}}?",
    body: "Hi {{customerName}},\n\nThanks for traveling with us on {{travelDate}}. We'd love to hear how {{tourName}} went. Your review helps other travelers.\n\n{{companyName}}",
  },
];