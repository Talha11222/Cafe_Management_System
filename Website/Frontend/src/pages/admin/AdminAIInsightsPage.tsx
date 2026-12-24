import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  Bot,
  Camera,
  CheckCircle2,
  Coffee,
  RefreshCw,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  askAdminCopilot,
  getAdminAIInsights,
  getVisionAudits,
  runVisionAudit,
  type AdminAIInsights,
  type VisionAuditResult,
} from "../../services/adminAiApi";

const ADMIN_PROMPTS = [
  "Summarize 7-day ML revenue forecast",
  "Which inventory items need urgent reorder?",
  "Show menu pricing & margin advice",
  "What is our peak staffing window?",
];

export default function AdminAIInsightsPage() {
  const [insights, setInsights] = useState<AdminAIInsights | null>(null);
  const [audits, setAudits] = useState<VisionAuditResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<
    { role: "assistant" | "user"; text: string }[]
  >([
    {
      role: "assistant",
      text: "Executive AI Copilot ready. Ask about 7-day ML demand forecasts, menu margin optimization, inventory burn rates, or peak-hour staffing.",
    },
  ]);
  const [promptInput, setPromptInput] = useState("");
  const [asking, setAsking] = useState(false);

  const [zone, setZone] = useState<"Espresso Bar" | "Pastry Case" | "Dry Storage">(
    "Espresso Bar"
  );
  const [imageName, setImageName] = useState("counter_snapshot.jpg");
  const [scanning, setScanning] = useState(false);
  const [latestAudit, setLatestAudit] = useState<VisionAuditResult | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ins, aud] = await Promise.all([
        getAdminAIInsights(),
        getVisionAudits(),
      ]);
      setInsights(ins);
      setAudits(aud);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin AI insights.");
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
      const reply = await askAdminCopilot(trimmed);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err instanceof Error ? err.message : "Error reaching Admin Copilot.",
        },
      ]);
    } finally {
      setAsking(false);
    }
  };

  const handleRunVisionAudit = async (confirm: boolean) => {
    setScanning(true);
    try {
      const audit = await runVisionAudit({
        zone,
        image_name: imageName,
        confirmed_adjustments: confirm,
      });
      setLatestAudit(audit);
      setAudits((prev) => [audit, ...prev.slice(0, 9)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Vision audit failed.");
    } finally {
      setScanning(false);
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
                BODRON <span className="text-[#DDA05E]">ADMIN AI</span>
              </strong>
              <small className="text-[11px] uppercase tracking-[0.2em] text-[#B5A496]">
                ML Forecasting · Margin Intelligence · YOLO Vision Audit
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
              to="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-4 py-2 text-xs font-semibold text-[#0D0907]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Admin Dashboard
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

        {/* Top KPIs */}
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              7-Day ML Forecast
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#DDA05E]">
              {insights
                ? `Rs. ${insights.kpis.projected_weekly_revenue.toLocaleString("en-PK")}`
                : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">Projected next 7 days</p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              Avg Order Value
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#F5EFEA]">
              {insights
                ? `Rs. ${insights.kpis.avg_order_value.toLocaleString("en-PK")}`
                : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">
              Across {insights?.kpis.valid_orders ?? 0} active orders
            </p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              Critical Stock Risk
            </span>
            <strong className="tabular-nums mt-2 block font-display text-2xl text-[#F5EFEA]">
              {insights ? insights.kpis.critical_stock_count : "—"}
            </strong>
            <p className="mt-1 text-xs text-[#8C7A6B]">Items under 48h supply</p>
          </div>

          <div className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-5">
            <span className="text-xs uppercase tracking-[0.16em] text-[#B5A496]">
              Peak Staffing Advice
            </span>
            <strong className="mt-2 block text-sm font-semibold text-[#F5EFEA]">
              {insights?.peak_staffing_window ?? "—"}
            </strong>
          </div>
        </section>

        {/* Chart + Executive AI Copilot */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* ML Forecast Chart */}
          <section className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[#33251E] pb-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-[#DDA05E]" />
                <div>
                  <h1 className="font-display text-xl font-semibold">
                    7-Day ML Demand &amp; Revenue Forecast
                  </h1>
                  <p className="text-xs text-[#B5A496]">
                    Daily projected revenue curve based on historical velocity
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 h-72 w-full">
              {insights ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={insights.forecast_series}>
                    <defs>
                      <linearGradient id="bodronGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#DDA05E" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#DDA05E" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#33251E" strokeDasharray="3 3" />
                    <XAxis dataKey="day" stroke="#B5A496" fontSize={12} />
                    <YAxis stroke="#B5A496" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#140E0B",
                        borderColor: "#33251E",
                        borderRadius: "12px",
                        color: "#F5EFEA",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="projected_revenue"
                      stroke="#DDA05E"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#bodronGold)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#8C7A6B]">
                  Loading forecast chart...
                </div>
              )}
            </div>
          </section>

          {/* Admin Executive AI Copilot */}
          <section className="flex flex-col rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-5">
            <div className="flex items-center gap-3 border-b border-[#33251E] pb-4">
              <Bot className="h-5 w-5 text-[#DDA05E]" />
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Executive AI Copilot
                </h2>
                <p className="text-xs text-[#B5A496]">
                  Revenue, pricing margins &amp; supply intelligence
                </p>
              </div>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[#33251E] bg-[#140E0B] p-4 max-h-64">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto bg-[#C98A4B] text-[#0D0907] font-medium"
                      : "border border-[#33251E] bg-[#1D1511] text-[#F5EFEA]"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {ADMIN_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => void handleAsk(p)}
                  className="rounded-full border border-[#33251E] bg-[#140E0B] px-3 py-1 text-[11px] text-[#B5A496] hover:border-[#C98A4B]/60 hover:text-[#F5EFEA]"
                >
                  {p}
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
                placeholder="Ask executive AI..."
                className="flex-1 rounded-full border border-[#33251E] bg-[#140E0B] px-4 py-2 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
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
        </div>

        {/* YOLO Vision Stock & Cup Count Audit + Inventory Reorder Predictor */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* YOLO Vision Audit */}
          <section className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-6">
            <div className="flex items-center gap-3 border-b border-[#33251E] pb-4">
              <Camera className="h-5 w-5 text-[#DDA05E]" />
              <div>
                <h2 className="font-display text-xl font-semibold">
                  YOLO Vision Stock &amp; Cup Count Audit
                </h2>
                <p className="text-xs text-[#B5A496]">
                  Upload counter/pantry snapshot &amp; confirm AI-detected counts
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <select
                value={zone}
                onChange={(e) =>
                  setZone(
                    e.target.value as "Espresso Bar" | "Pastry Case" | "Dry Storage"
                  )
                }
                className="rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-2.5 text-sm text-[#F5EFEA]"
              >
                <option value="Espresso Bar">Espresso Bar</option>
                <option value="Pastry Case">Pastry Case</option>
                <option value="Dry Storage">Dry Storage</option>
              </select>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImageName(e.target.files?.[0]?.name || "counter_snapshot.jpg")
                }
                className="rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-2 text-xs text-[#B5A496]"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={scanning}
                onClick={() => void handleRunVisionAudit(false)}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-5 py-2.5 text-xs font-semibold text-[#0D0907]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {scanning ? "Scanning..." : "Run AI Count Scan"}
              </button>

              {latestAudit && !latestAudit.confirmed && (
                <button
                  type="button"
                  disabled={scanning}
                  onClick={() => void handleRunVisionAudit(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C98A4B] px-5 py-2.5 text-xs font-semibold text-[#DDA05E]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirm &amp; Log Audit
                </button>
              )}
            </div>

            {latestAudit && (
              <div className="mt-5 rounded-2xl border border-[#33251E] bg-[#140E0B] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#DDA05E]">
                    {latestAudit.audit_id} · {latestAudit.zone}
                  </span>
                  <span className="text-[#B5A496]">
                    {latestAudit.discrepancies} discrepancy(ies)
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {latestAudit.detections.map((d) => (
                    <li
                      key={d.label}
                      className="flex items-center justify-between border-b border-[#33251E]/60 pb-1.5"
                    >
                      <span>{d.label}</span>
                      <span className="tabular-nums text-[#B5A496]">
                        Detected <strong className="text-[#F5EFEA]">{d.detected_count}</strong> / System {d.system_count} ({Math.round(d.confidence * 100)}%)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {audits.length > 0 && (
              <p className="mt-4 text-xs text-[#8C7A6B]">
                Recent audits logged: {audits.length} (Latest: {audits[0].audit_id} in {audits[0].zone})
              </p>
            )}
          </section>

          {/* AI Inventory Reorder Predictor */}
          <section className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-6 lg:col-span-6">
            <div className="border-b border-[#33251E] pb-4">
              <h2 className="font-display text-xl font-semibold">
                AI Inventory Reorder &amp; Burn Predictor
              </h2>
              <p className="text-xs text-[#B5A496]">
                Estimated days remaining and recommended restock quantities
              </p>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#33251E] text-[#8C7A6B]">
                    <th className="py-2.5">Item</th>
                    <th className="py-2.5">Stock</th>
                    <th className="py-2.5">Days Left</th>
                    <th className="py-2.5">Risk</th>
                    <th className="py-2.5">Suggest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#33251E]/60">
                  {insights?.reorder_predictions.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 font-medium text-[#F5EFEA]">{row.name}</td>
                      <td className="tabular-nums py-2.5 text-[#B5A496]">
                        {row.current_qty} {row.unit}
                      </td>
                      <td className="tabular-nums py-2.5 text-[#F5EFEA]">
                        {row.days_remaining}d
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            row.risk === "Critical"
                              ? "bg-red-500/20 text-red-300"
                              : row.risk === "Watch"
                              ? "bg-amber-500/20 text-[#DDA05E]"
                              : "bg-emerald-500/20 text-emerald-300"
                          }`}
                        >
                          {row.risk}
                        </span>
                      </td>
                      <td className="tabular-nums py-2.5 text-[#DDA05E]">
                        +{row.suggested_reorder} {row.unit}
                      </td>
                    </tr>
                  ))}
                  {(!insights || insights.reorder_predictions.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#8C7A6B]">
                        No inventory items found in database yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
