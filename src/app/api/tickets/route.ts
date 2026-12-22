import { NextResponse } from "next/server";
import { createTicketSchema, INITIAL_TICKETS, type Ticket } from "@/lib/validators";

let tickets: Ticket[] = [...INITIAL_TICKETS];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").toLowerCase();
  const status = searchParams.get("status") || "All";
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = 5;

  const filtered = tickets.filter((t) => {
    const matchesQ =
      t.customer.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q);
    const matchesStatus = status === "All" || t.status === status;
    return matchesQ && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);

  return NextResponse.json({ data, totalPages, page, total: filtered.length });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const newTicket: Ticket = {
      id: `TCK-${100 + tickets.length + 1}`,
      ...parsed.data,
      updatedAt: new Date().toISOString().split("T")[0],
    };

    tickets = [newTicket, ...tickets];
    return NextResponse.json({ data: newTicket }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
