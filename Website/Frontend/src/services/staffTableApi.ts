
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

export type TableStatus = "Available" | "Occupied" | "Reserved";

export type StaffTable = {
  table_id: string;
  table_name: string;
  status: TableStatus;
  created_at: string;
  updated_at: string;
};

export type StaffTablesResponse = {
  status: string;
  total_tables: number;
  available_tables: number;
  occupied_tables: number;
  reserved_tables: number;
  tables: StaffTable[];
};

async function handleResponse<T>(
  response: Response
): Promise<T> {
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

// Get staff tables with optional filters.
export async function getStaffTables(
  filters?: {
    status?: TableStatus;
    search?: string;
  }
): Promise<StaffTablesResponse> {
  const params = new URLSearchParams();

  if (filters?.status) {
    params.set("status", filters.status);
  }

  if (filters?.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/staff/tables${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse<StaffTablesResponse>(response);
}

// Update table availability status.
export async function updateStaffTableStatus(
  tableId: string,
  status: TableStatus
): Promise<StaffTable> {
  const response = await fetch(
    `${API_URL}/api/staff/tables/${encodeURIComponent(tableId)}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ status }),
    }
  );

  const data = await handleResponse<{
    status: string;
    message: string;
    table: StaffTable;
  }>(response);

  return data.table;
}
