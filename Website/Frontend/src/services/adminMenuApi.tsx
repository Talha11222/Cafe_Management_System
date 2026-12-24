
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type AdminMenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  tag: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type MenuStatus = "Active" | "Inactive";

export type AdminMenuResponse = {
  status: string;
  total_items: number;
  active_items: number;
  inactive_items: number;
  items: AdminMenuItem[];
};

export type MenuItemRequest = {
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  tag: string;
};

export type MenuItemResponse = {
  status: string;
  message?: string;
  item: AdminMenuItem;
};

type MenuFilters = {
  search?: string;
  category?: string;
  status?: MenuStatus;
};

function getAuthHeaders(includeJson = false): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    sessionStorage.removeItem("cafe_access_token");
    sessionStorage.removeItem("cafe_user");
    window.location.href = "/login";

    throw new Error("Your session has expired. Please log in again.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || "Something went wrong."
    );
  }

  return data as T;
}

// GET ALL MENU PRODUCTS WITH SEARCH AND FILTERS

export async function getAdminMenu(
  filters: MenuFilters = {}
): Promise<AdminMenuResponse> {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/admin/menu${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse<AdminMenuResponse>(response);
}

// GET ONE MENU PRODUCT

export async function getAdminMenuItem(
  itemId: string
): Promise<MenuItemResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/menu/${encodeURIComponent(itemId)}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse<MenuItemResponse>(response);
}

// CREATE MENU PRODUCT

export async function createAdminMenuItem(
  item: MenuItemRequest
): Promise<MenuItemResponse> {
  const response = await fetch(`${API_URL}/api/admin/menu`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(item),
  });

  return handleResponse<MenuItemResponse>(response);
}

// UPDATE MENU PRODUCT

export async function updateAdminMenuItem(
  itemId: string,
  item: MenuItemRequest
): Promise<MenuItemResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/menu/${encodeURIComponent(itemId)}`,
    {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(item),
    }
  );

  return handleResponse<MenuItemResponse>(response);
}

// ACTIVATE OR DEACTIVATE MENU PRODUCT

export async function updateAdminMenuItemStatus(
  itemId: string,
  isActive: boolean
): Promise<MenuItemResponse> {
  const response = await fetch(
    `${API_URL}/api/admin/menu/${encodeURIComponent(itemId)}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        is_active: isActive,
      }),
    }
  );

  return handleResponse<MenuItemResponse>(response);
}

// DELETE MENU PRODUCT

export async function deleteAdminMenuItem(
  itemId: string
): Promise<{ status: string; message: string }> {
  const response = await fetch(
    `${API_URL}/api/admin/menu/${encodeURIComponent(itemId)}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(response);
}
