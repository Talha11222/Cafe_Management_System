
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export type InventoryUnit =
  | "kg"
  | "grams"
  | "litres"
  | "ml"
  | "pieces"
  | "bottles"
  | "packs";

export type InventoryStockStatus = "In Stock" | "Low Stock";

export type ShortagePriority = "Low" | "Medium" | "High";

export type ShortageReportStatus =
  | "Pending"
  | "Reviewed"
  | "Resolved";

export interface AdminInventoryItem {
  inventory_id: string;
  name: string;
  category: string;
  quantity: number;
  unit: InventoryUnit;
  unit_price: number;
  min_stock: number;
  description?: string | null;
  stock_status: InventoryStockStatus;
  stock_value: number;
  created_at?: string;
  updated_at?: string;
}

export interface InventoryItemRequest {
  name: string;
  category: string;
  quantity: number;
  unit: InventoryUnit;
  unit_price: number;
  min_stock: number;
  description: string | null;
}

export interface AdminInventoryResponse {
  status?: string;
  total_items: number;
  low_stock_items: number;
  total_stock_value: number;
  items: AdminInventoryItem[];
}

export interface InventoryItemResponse {
  status?: string;
  message?: string;
  item: AdminInventoryItem;
}

export interface InventoryActionResponse {
  status?: string;
  message?: string;
}

export interface ShortageReport {
  report_id: string;
  inventory_id: string;
  item_name: string;
  category: string;
  available_quantity: number;
  unit: InventoryUnit;
  required_quantity?: number | null;
  description?: string | null;
  priority: ShortagePriority;
  status: ShortageReportStatus;
  created_at: string;
  updated_at?: string;
}

export interface ShortageReportsResponse {
  total?: number;
  reports?: ShortageReport[];
  items?: ShortageReport[];
}

async function inventoryRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = sessionStorage.getItem("cafe_access_token");

  if (!token) {
    window.location.href = "/login";
    throw new Error("Your session has expired. Please log in again.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    sessionStorage.removeItem("cafe_access_token");
    sessionStorage.removeItem("cafe_user");
    window.location.href = "/login";

    throw new Error("Your session has expired. Please log in again.");
  }

  if (!response.ok) {
    const message =
      data?.detail ||
      data?.message ||
      "The inventory request could not be completed.";

    throw new Error(
      typeof message === "string"
        ? message
        : "Please check the information and try again."
    );
  }

  return data as T;
}

// GET ALL INVENTORY ITEMS

export async function getAdminInventory(params?: {
  search?: string;
  category?: string;
  stock_status?: InventoryStockStatus;
}): Promise<AdminInventoryResponse> {
  const query = new URLSearchParams();

  if (params?.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params?.category && params.category !== "All") {
    query.set("category", params.category);
  }

  if (params?.stock_status) {
    query.set("stock_status", params.stock_status);
  }

  const queryString = query.toString();

  return inventoryRequest<AdminInventoryResponse>(
    `/api/inventory${queryString ? `?${queryString}` : ""}`
  );
}

// GET ONE INVENTORY ITEM

export async function getAdminInventoryItem(
  inventoryId: string
): Promise<InventoryItemResponse> {
  return inventoryRequest<InventoryItemResponse>(
    `/api/inventory/${encodeURIComponent(inventoryId)}`
  );
}

// CREATE INVENTORY ITEM

export async function createAdminInventoryItem(
  payload: InventoryItemRequest
): Promise<InventoryItemResponse> {
  return inventoryRequest<InventoryItemResponse>(
    "/api/inventory",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

// UPDATE INVENTORY ITEM

export async function updateAdminInventoryItem(
  inventoryId: string,
  payload: InventoryItemRequest
): Promise<InventoryItemResponse> {
  return inventoryRequest<InventoryItemResponse>(
    `/api/inventory/${encodeURIComponent(inventoryId)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

// UPDATE STOCK QUANTITY

export async function updateInventoryStock(
  inventoryId: string,
  quantity: number
): Promise<InventoryItemResponse> {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error("Stock quantity cannot be negative.");
  }

  return inventoryRequest<InventoryItemResponse>(
    `/api/inventory/${encodeURIComponent(inventoryId)}/stock`,
    {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    }
  );
}

// DELETE INVENTORY ITEM

export async function deleteAdminInventoryItem(
  inventoryId: string
): Promise<InventoryActionResponse> {
  return inventoryRequest<InventoryActionResponse>(
    `/api/inventory/${encodeURIComponent(inventoryId)}`,
    {
      method: "DELETE",
    }
  );
}

// GET STAFF SHORTAGE REPORTS

export async function getAdminShortageReports(
  status?: ShortageReportStatus
): Promise<ShortageReportsResponse> {
  const query = new URLSearchParams();

  if (status) {
    query.set("status", status);
  }

  const queryString = query.toString();

  return inventoryRequest<ShortageReportsResponse>(
    `/api/staff/inventory/shortage-reports${
      queryString ? `?${queryString}` : ""
    }`
  );
}

// UPDATE SHORTAGE REPORT STATUS

export async function updateShortageReportStatus(
  reportId: string,
  status: ShortageReportStatus
): Promise<InventoryActionResponse> {
  return inventoryRequest<InventoryActionResponse>(
    `/api/inventory/shortage-reports/${encodeURIComponent(reportId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
}
