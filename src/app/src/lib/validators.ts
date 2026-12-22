import { z } from "zod";

export const ticketStatusEnum = z.enum(["Open", "In Progress", "Resolved"]);
export const ticketPriorityEnum = z.enum(["Low", "Medium", "High"]);

export const createTicketSchema = z.object({
  customer: z.string().min(2, "Customer name must be at least 2 characters"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  priority: ticketPriorityEnum,
  status: ticketStatusEnum.default("Open"),
});

export type Ticket = {
  id: string;
  customer: string;
  subject: string;
  priority: z.infer<typeof ticketPriorityEnum>;
  status: z.infer<typeof ticketStatusEnum>;
  updatedAt: string;
};

export const INITIAL_TICKETS: Ticket[] = [
  { id: "TCK-101", customer: "Aarav Sharma", subject: "Unable to reset dashboard password", priority: "High", status: "Open", updatedAt: "2026-12-22" },
  { id: "TCK-102", customer: "Priya Verma", subject: "Invoice PDF download returning 500 error", priority: "High", status: "In Progress", updatedAt: "2026-12-21" },
  { id: "TCK-103", customer: "Rohan Mehta", subject: "Upgrade request from Starter to Pro plan", priority: "Medium", status: "Open", updatedAt: "2026-12-21" },
  { id: "TCK-104", customer: "Sneha Patel", subject: "Webhook latency spike on EU region", priority: "Medium", status: "In Progress", updatedAt: "2026-12-20" },
  { id: "TCK-105", customer: "Vikram Singh", subject: "Add two new team member seats", priority: "Low", status: "Resolved", updatedAt: "2026-12-19" },
  { id: "TCK-106", customer: "Ananya Iyer", subject: "CSV export missing createdAt column", priority: "Low", status: "Resolved", updatedAt: "2026-12-18" },
];
