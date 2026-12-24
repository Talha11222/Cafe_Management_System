const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function getAuthHeaders(): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export interface AdminAIInsights {
  kpis: {
    total_revenue: number;
    valid_orders: number;
    avg_order_value: number;
    projected_weekly_revenue: number;
    critical_stock_count: number;
  };
  forecast_series: {
    day: string;
    projected_revenue: number;
    predicted_orders: number;
    range_low: number;
    range_high: number;
  }[];
  reorder_predictions: {
    id: string;
    name: string;
    current_qty: number;
    unit: string;
    days_remaining: number;
    risk: "Critical" | "Watch" | "Healthy";
    suggested_reorder: number;
  }[];
  pricing_recommendations: {
    id: string;
    name: string;
    price: number;
    orders_count: number;
    est_margin_pct: number;
    ai_advice: string;
  }[];
  peak_staffing_window: string;
}

export interface VisionAuditResult {
  audit_id: string;
  zone: "Espresso Bar" | "Pastry Case" | "Dry Storage";
  image_name: string;
  detections: {
    label: string;
    detected_count: number;
    system_count: number;
    confidence: number;
  }[];
  discrepancies: number;
  confirmed: boolean;
  audited_by: string;
  created_at: string;
}

export async function getAdminAIInsights(): Promise<AdminAIInsights> {
  const res = await fetch(`${API_URL}/api/admin/ai/insights`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to load admin AI insights.");
  }
  return data as AdminAIInsights;
}

export async function askAdminCopilot(prompt: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/admin/ai/copilot`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to reach Admin AI Copilot.");
  }
  return data.reply as string;
}

export async function runVisionAudit(payload: {
  zone: "Espresso Bar" | "Pastry Case" | "Dry Storage";
  image_name: string;
  confirmed_adjustments: boolean;
}): Promise<VisionAuditResult> {
  const res = await fetch(`${API_URL}/api/admin/ai/vision-audit`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to run vision audit.");
  }
  return data.audit as VisionAuditResult;
}

export async function getVisionAudits(): Promise<VisionAuditResult[]> {
  const res = await fetch(`${API_URL}/api/admin/ai/vision-audits`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to load vision audit history.");
  }
  return (data.audits ?? []) as VisionAuditResult[];
}
