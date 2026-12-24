import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Clock3,
  Coffee,
  Flame,
  NotebookPen,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";

import {
  askStaffAI,
  createShiftNote,
  getShiftNotes,
  getStaffAIBriefing,
  type ShiftNote,
  type StaffAIBriefing,
} from "../../services/staffAiApi";

const QUICK_PROMPTS = [
  "What is our current rush & prep time?",
  "Any low-stock items to watch?",
  "How many tables are free?",
  "Draft a shift handoff summary",
];

export default function StaffAIAssistantPage() {
  const [briefing, setBriefing] = useState<StaffAIBriefing | null>(null);
  const [notes, setNotes] = useState<ShiftNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<
    { role: "assistant" | "user"; text: string }[]
  >([
    {
      role: "assistant",
      text: "Staff Barista Copilot online. Ask me about queue prep times, low-stock alerts, floor availability, or shift handoff notes.",
    },
  ]);
  const [promptInput, setPromptInput] = useState("");
  const [asking, setAsking] = useState(false);

  const [shift, setShift] = useState<"Morning" | "Afternoon" | "Evening">("Morning");
  const [priority, setPriority] = useState<"Normal" | "Attention" | "Urgent">("Normal");
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [b, n] = await Promise.all([getStaffAIBriefing(), getShiftNotes()]);
      setBriefing(b);
      setNotes(n);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff AI data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleAsk = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || asking) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setPromptInput("");
    setAsking(true);
    try {
      const reply = await askStaffAI(trimmed);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err instanceof Error ? err.message : "Error reaching AI copilot.",
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const handleSaveNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || savingNote) return;
    setSavingNote(true);
    try {
      const created = await createShiftNote({
        shift,
        priority,
        note: noteText.trim(),
      });
      setNotes((prev) => [created, ...prev]);
      setNoteText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save shift note.");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0D0907] text-[#F5EFEA]">
      <header className="border-b border-[#33251E] bg-[#140E0B] px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#C98A4B]/50 bg-[#1D1511] text-[#DDA05E]">
              <Coffee className="h-5 w-5" />
            </span>
            <div>
              <strong className="block font-display text-lg tracking-wider">
                BODRON <span className="text-[#DDA05E]">STAFF</span>
              </strong>
              <small className="text-[11px] uppercase tracking-[0.2em] text-[#B5A496]">
                Barista AI Copilot &amp; Shift Handoff
              </small>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-[#33251E] bg-[#1D1511] px-4 py-2 text-xs font-medium text-[#B5A496] hover:text-[#F5EFEA]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              to="/staff/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-4 py-2 text-xs font-semibold text-[#0D0907]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Staff Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {error && (
          <div className="rounded-2xl border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Live AI Queue & Prep Briefing */}
        <section className="grid gap-5 md:grid-cols-4">
          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              <Flame className="h-4 w-4 text-[#DDA05E]" />
              Rush Status
            </span>
            <strong className="mt-2 block font-display text-2xl text-[#F5EFEA]">
              {briefing?.rush_level ?? "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">
              {briefing ? `${briefing.queue.pending} pending · ${briefing.queue.preparing} preparing` : "Loading..."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              <Clock3 className="h-4 w-4 text-[#DDA05E]" />
              Est. Queue Clear
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#DDA05E]">
              {briefing ? `~${briefing.est_clear_minutes} min` : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">
              {briefing ? `${briefing.queue.ready} ready for pickup` : "Calculating"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              <AlertTriangle className="h-4 w-4 text-[#DDA05E]" />
              Low-Stock Alerts
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#F5EFEA]">
              {briefing ? briefing.low_stock.length : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">
              Items at or below minimum
            </p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              <Sparkles className="h-4 w-4 text-[#DDA05E]" />
              Floor Availability
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#F5EFEA]">
              {briefing ? `${briefing.available_tables}/${briefing.total_tables}` : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">
              {briefing ? `${briefing.upcoming_reservations} active bookings` : "Checking floor"}
            </p>
          </div>
        </section>

        {/* AI Copilot + Shift Handoff Notes */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Staff AI Barista Copilot */}
          <section className="flex flex-col rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-7">
            <div className="flex items-center gap-3 border-b border-[#33251E] pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#140E0B] text-[#DDA05E]">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-xl font-semibold">
                  Staff Barista &amp; Floor Copilot
                </h1>
                <p className="text-xs text-[#B5A496]">
                  Live queue, stock, and table guidance for frontline staff
                </p>
              </div>
            </div>

            {briefing && briefing.recommendations.length > 0 && (
              <div className="mt-4 rounded-2xl border border-[#C98A4B]/30 bg-[#140E0B] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DDA05E]">
                  Live Shift Recommendations
                </p>
                <ul className="mt-2 space-y-1 text-xs text-[#F5EFEA]">
                  {briefing.recommendations.map((rec, i) => (
                    <li key={i}>• {rec}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[#33251E] bg-[#140E0B] p-4 max-h-80">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto bg-[#C98A4B] text-[#0D0907] font-medium"
                      : "bg-[#1D1511] text-[#F5EFEA] border border-[#33251E]"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleAsk(q)}
                  className="rounded-full border border-[#33251E] bg-[#140E0B] px-3 py-1.5 text-xs text-[#B5A496] hover:border-[#C98A4B]/60 hover:text-[#F5EFEA]"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAsk(promptInput);
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask about queue load, low stock, or tables..."
                className="flex-1 rounded-full border border-[#33251E] bg-[#140E0B] px-4 py-2.5 text-sm text-[#F5EFEA] placeholder:text-[#8C7A6B] focus:border-[#C98A4B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={asking}
                className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] text-[#0D0907]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>

          {/* Right: Shift Handoff Notes */}
          <section className="flex flex-col rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-5">
            <div className="flex items-center gap-3 border-b border-[#33251E] pb-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#140E0B] text-[#DDA05E]">
                <NotebookPen className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Shift Handoff Log
                </h2>
                <p className="text-xs text-[#B5A496]">
                  Leave prep, grinder, or stock notes for the next shift
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveNote} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={shift}
                  onChange={(e) =>
                    setShift(e.target.value as "Morning" | "Afternoon" | "Evening")
                  }
                  className="rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-2 text-xs text-[#F5EFEA]"
                >
                  <option value="Morning">Morning Shift</option>
                  <option value="Afternoon">Afternoon Shift</option>
                  <option value="Evening">Evening Shift</option>
                </select>
                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as "Normal" | "Attention" | "Urgent")
                  }
                  className="rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-2 text-xs text-[#F5EFEA]"
                >
                  <option value="Normal">Normal</option>
                  <option value="Attention">Attention</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <textarea
                rows={3}
                required
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g., Grinder #2 calibrated for Yirgacheffe; 2 oat milk cases left..."
                className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] p-3 text-sm text-[#F5EFEA] placeholder:text-[#8C7A6B] focus:border-[#C98A4B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingNote}
                className="w-full rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] py-2.5 text-xs font-semibold text-[#0D0907]"
              >
                {savingNote ? "Saving Note..." : "Post Shift Handoff Note"}
              </button>
            </form>

            <div className="mt-5 flex-1 space-y-3 overflow-y-auto max-h-72">
              {notes.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#8C7A6B]">
                  No shift notes posted yet.
                </p>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.note_id}
                    className="rounded-2xl border border-[#33251E] bg-[#140E0B] p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#DDA05E]">
                        {n.shift} · {n.priority}
                      </span>
                      <span className="text-[#8C7A6B]">{n.author}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F5EFEA]">
                      {n.note}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
