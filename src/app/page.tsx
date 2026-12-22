"use client";

import { useEffect, useState } from "react";
import { Bot, Send, Search, Plus } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { KpiCard } from "@/components/KpiCard";
import type { Ticket } from "@/lib/validators";

const CHART_DATA = [
  { day: "Mon", tickets: 18 },
  { day: "Tue", tickets: 24 },
  { day: "Wed", tickets: 21 },
  { day: "Thu", tickets: 30 },
  { day: "Fri", tickets: 27 },
  { day: "Sat", tickets: 14 },
  { day: "Sun", tickets: 12 },
];

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function DashboardPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [customer, setCustomer] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  async function fetchTickets() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/tickets?q=${encodeURIComponent(search)}&status=${encodeURIComponent(statusFilter)}&page=${page}`
      );
      if (!res.ok) throw new Error("Failed to load tickets");
      const json = await res.json();
      setTickets(json.data);
      setTotalPages(json.totalPages);
    } catch {
      setError("Could not load tickets. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, page]);

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    setFormMsg(null);
    const trimmedCustomer = customer.trim();
    const trimmedSubject = subject.trim();

    if (trimmedCustomer.length < 2 || trimmedSubject.length < 5) {
      setFormMsg("Enter a valid customer name (2+ chars) and subject (5+ chars).");
      return;
    }

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: trimmedCustomer,
          subject: trimmedSubject,
          priority,
          status: "Open",
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        setFormMsg(json.error || `Server error (${res.status})`);
        return;
      }

      setCustomer("");
      setSubject("");
      setFormMsg("Ticket created successfully.");
      setTickets((prev) => [json.data, ...prev]);
    } catch {
      setFormMsg("Network error: could not reach /api/tickets");
    }
  }

  async function handleAiSubmit(e: React.FormEvent) {
    e.preventDefault();
    const prompt = aiInput.trim();
    if (!prompt || aiLoading) return;

    setAiError(null);
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: prompt,
    };
    setMessages((prev) => [...prev, userMsg]);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");

      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-ai`, role: "assistant", content: data.reply },
      ]);
    } catch {
      setAiError("Error contacting AI API. Check your API key in Vercel.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Bot className="h-6 w-6 text-indigo-600" />
            <span>DeskPulse AI</span>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            SaaS Support Copilot
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard title="Open Tickets" value="24" delta="+8% from last week" />
          <KpiCard title="Avg. Response Time" value="14m" delta="-22% faster" />
          <KpiCard title="AI Assisted Replies" value="142" delta="68% resolution rate" />
          <KpiCard title="CSAT Score" value="96.4%" delta="+1.8% this month" />
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Weekly Ticket Volume</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="tickets" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
              <Bot className="h-5 w-5 text-indigo-600" /> AI Support Copilot
            </h2>
            <div className="mb-3 max-h-56 flex-1 space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-3 text-sm">
              {messages.length === 0 && (
                <p className="text-slate-500">
                  Ask me to draft a polite customer reply, summarize ticket issues, or suggest troubleshooting steps.
                </p>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-lg p-2 ${
                    m.role === "user"
                      ? "ml-6 bg-indigo-600 text-white"
                      : "mr-6 border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {aiLoading && <p className="text-xs text-slate-500">Thinking...</p>}
              {aiError && <p className="text-xs text-red-600">{aiError}</p>}
            </div>
            <form onSubmit={handleAiSubmit} className="flex gap-2">
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ask AI to draft a reply..."
                aria-label="AI prompt"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading}
                aria-label="Send prompt"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-slate-900">Support Tickets</h2>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search tickets..."
                  aria-label="Search tickets"
                  className="rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleCreateTicket} className="mb-4 grid gap-2 sm:grid-cols-4">
            <input
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Customer name"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ticket subject"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:col-span-2"
            />
            <div className="flex gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as "Low" | "Medium" | "High")}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              <button
                type="submit"
                className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </form>
          {formMsg && <p className="mb-3 text-xs text-slate-600">{formMsg}</p>}

          {loading ? (
            <p className="py-6 text-center text-sm text-slate-500">Loading tickets...</p>
          ) : error ? (
            <p className="py-6 text-center text-sm text-red-600">{error}</p>
          ) : tickets.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No tickets match your search.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">ID</th>
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Subject</th>
                    <th className="py-2 pr-4">Priority</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 pr-4 font-mono text-xs">{t.id}</td>
                      <td className="py-2.5 pr-4 font-medium">{t.customer}</td>
                      <td className="py-2.5 pr-4 text-slate-600">{t.subject}</td>
                      <td className="py-2.5 pr-4">{t.priority}</td>
                      <td className="py-2.5 pr-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium">
                          {t.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-500">{t.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-300 px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
