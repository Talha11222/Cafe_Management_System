
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type TableStatus = "Available" | "Occupied" | "Reserved";

export interface AdminTable {
  table_id: string;
  table_name: string;
  status: TableStatus;
  created_at: string;
  updated_at: string;
}

export interface AdminTablesResponse {
  status: string;
  total_tables: number;
  available_tables: number;
  occupied_tables: number;
  reserved_tables: number;
  tables: AdminTable[];
}

interface TableResponse {
  status: string;
  message: string;
  table: AdminTable;
}

interface DeleteTableResponse {
  status: string;
  message: string;
}

function getHeaders(): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Something went wrong."
    );
  }

  return data as T;
}

// GET: Retrieve administrator tables
export async function getAdminTables(filters?: {
  status?: TableStatus | "";
  search?: string;
}): Promise<AdminTablesResponse> {
  const params = new URLSearchParams();

  if (filters?.status) {
    params.append("status", filters.status);
  }

  if (filters?.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/admin/tables${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getHeaders(),
    }
  );

  return handleResponse<AdminTablesResponse>(response);
}

// POST: Create a new table
export async function createAdminTable(
  table_name: string
): Promise<TableResponse> {
  const response = await fetch(`${API_URL}/api/admin/tables`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ table_name }),
  });

  return handleResponse<TableResponse>(response);
}

// PUT: Update table name
export async function updateAdminTable(
  table_id: string,
  table_name: string
): Promise<TableResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/tables/${encodeURIComponent(table_id)}`,
    {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({ table_name }),
    }
  );

  return handleResponse<TableResponse>(response);
}

// PATCH: Update table status
export async function updateAdminTableStatus(
  table_id: string,
  status: TableStatus
): Promise<TableResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/tables/${encodeURIComponent(table_id)}/status`,
    {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    }
  );

  return handleResponse<TableResponse>(response);
}

// DELETE: Delete a table
export async function deleteAdminTable(
  table_id: string
): Promise<DeleteTableResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/tables/${encodeURIComponent(table_id)}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    }
  );

  return handleResponse<DeleteTableResponse>(response);
}
