
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function getAuthHeaders(includeJson = false): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export type StaffInventoryItem = {
  inventory_id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_stock: number;
  stock_status: "In Stock" | "Low Stock";
  description?: string | null;
};

export type InventoryShortageReport = {
  report_id: string;
  inventory_id: string;
  item_name: string;
  category: string;
  available_quantity: number;
  unit: string;
  required_quantity?: number | null;
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "Reviewed" | "Resolved";
  created_at: string;
  updated_at: string;
};

export type ShortageReportPayload = {
  inventory_id: string;
  required_quantity?: number;
  description: string;
  priority: "Low" | "Medium" | "High";
};

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (response.status === 401) {
    sessionStorage.removeItem("cafe_access_token");
    sessionStorage.removeItem("cafe_user");
    window.location.href = "/login";

    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again."
    );
  }

  return data as T;
}

// Get staff inventory with optional filters.
export async function getStaffInventory(
  filters?: {
    category?: string;
    stock_status?: "In Stock" | "Low Stock";
    search?: string;
  }
): Promise<{
  total_items: number;
  low_stock_items: number;
  items: StaffInventoryItem[];
}> {
  const params = new URLSearchParams();

  if (filters?.category) {
    params.set("category", filters.category);
  }

  if (filters?.stock_status) {
    params.set("stock_status", filters.stock_status);
  }

  if (filters?.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/staff/inventory${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(response);
}

// Submit a stock shortage report.
export async function createShortageReport(
  payload: ShortageReportPayload
): Promise<InventoryShortageReport> {
  const response = await fetch(
    `${API_URL}/api/staff/inventory/shortage-reports`,
    {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    }
  );

  const data = await handleResponse<{
    status: string;
    message: string;
    report: InventoryShortageReport;
  }>(response);

  return data.report;
}

// Get submitted shortage reports.
export async function getShortageReports(
  status?: "Pending" | "Reviewed" | "Resolved"
): Promise<InventoryShortageReport[]> {
  const params = new URLSearchParams();

  if (status) {
    params.set("status", status);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/staff/inventory/shortage-reports${
      query ? `?${query}` : ""
    }`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data = await handleResponse<{
    reports: InventoryShortageReport[];
  }>(response);

  return data.reports;
}
