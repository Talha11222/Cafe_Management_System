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

export interface StaffAIBriefing {
  rush_level: "Calm" | "Moderate" | "High Rush";
  est_clear_minutes: number;
  queue: {
    pending: number;
    preparing: number;
    ready: number;
  };
  available_tables: number;
  total_tables: number;
  upcoming_reservations: number;
  low_stock: {
    name: string;
    quantity: number;
    unit: string;
    minimum_stock: number;
  }[];
  top_drinks: { name: string; count: number }[];
  recommendations: string[];
}

export interface ShiftNote {
  note_id: string;
  shift: "Morning" | "Afternoon" | "Evening";
  priority: "Normal" | "Attention" | "Urgent";
  note: string;
  author: string;
  created_at: string;
}

export async function getStaffAIBriefing(): Promise<StaffAIBriefing> {
  const res = await fetch(`${API_URL}/api/staff/ai/briefing`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to load staff AI briefing.");
  }
  return data as StaffAIBriefing;
}

export async function askStaffAI(prompt: string): Promise<string> {
  const res = await fetch(`${API_URL}/api/staff/ai/assistant`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ prompt }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to reach Staff AI Copilot.");
  }
  return data.reply as string;
}

export async function getShiftNotes(): Promise<ShiftNote[]> {
  const res = await fetch(`${API_URL}/api/staff/shift-notes`, {
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to load shift notes.");
  }
  return (data.notes ?? []) as ShiftNote[];
}

export async function createShiftNote(payload: {
  shift: "Morning" | "Afternoon" | "Evening";
  priority: "Normal" | "Attention" | "Urgent";
  note: string;
}): Promise<ShiftNote> {
  const res = await fetch(`${API_URL}/api/staff/shift-notes`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || "Unable to save shift note.");
  }
  return data.note as ShiftNote;
}
