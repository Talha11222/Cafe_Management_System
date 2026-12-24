
const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getAuthHeaders(): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse<T>(
  response: Response
): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Something went wrong."
    );
  }

  return data as T;
}

export interface StaffMember {
  user_id: string;
  full_name: string;
  email: string;
  role: "Staff";
  is_active: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StaffListResponse {
  total_staff: number;
  active_staff: number;
  inactive_staff: number;
  staff: StaffMember[];
}

export interface CreateStaffRequest {
  full_name: string;
  email: string;
  password: string;
}

export const adminStaffApi = {
  async getAll(search = ""): Promise<StaffListResponse> {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    const response = await fetch(
      `${API_URL}/api/admin/staff?${params.toString()}`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    return handleResponse<StaffListResponse>(response);
  },

  async getById(userId: string): Promise<StaffMember> {
    const response = await fetch(
      `${API_URL}/api/admin/staff/${encodeURIComponent(userId)}`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    return handleResponse<StaffMember>(response);
  },

  async create(data: CreateStaffRequest) {
    const response = await fetch(`${API_URL}/api/auth/staff`, {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    return handleResponse<{
      message: string;
      user_id: string;
    }>(response);
  },

  async updateStatus(userId: string, isActive: boolean) {
    const response = await fetch(
      `${API_URL}/api/admin/staff/${encodeURIComponent(userId)}/status`,
      {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          is_active: isActive,
        }),
      }
    );

    return handleResponse<{
      message: string;
      user_id: string;
      is_active: boolean;
    }>(response);
  },

  async resetPassword(userId: string, newPassword: string) {
    const response = await fetch(
      `${API_URL}/api/admin/staff/${encodeURIComponent(userId)}/password`,
      {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          new_password: newPassword,
        }),
      }
    );

    return handleResponse<{ message: string }>(response);
  },

  async delete(userId: string) {
    const response = await fetch(
      `${API_URL}/api/admin/staff/${encodeURIComponent(userId)}`,
      {
        method: "DELETE",
        headers: getAuthHeaders(),
      }
    );

    return handleResponse<{ message: string }>(response);
  },
};
