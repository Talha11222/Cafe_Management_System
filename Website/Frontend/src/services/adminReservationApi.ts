
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type ReservationStatus =
  | "Pending"
  | "Confirmed"
  | "Seated"
  | "Completed"
  | "Cancelled";

export interface AdminReservation {
  reservation_id: string;
  customer_name: string;
  phone: string;
  email?: string | null;
  party_size: number;
  reservation_at: string;
  table_name: string;
  special_request?: string | null;
  duration_minutes?: number;
  status: ReservationStatus;
  created_at?: string;
  updated_at?: string;
}

export interface AdminReservationsResponse {
  status: string;
  total_reservations: number;
  all_reservations: number;
  pending_reservations: number;
  confirmed_reservations: number;
  seated_reservations: number;
  completed_reservations: number;
  cancelled_reservations: number;
  reservations: AdminReservation[];
}

export interface ReservationPayload {
  customer_name: string;
  phone: string;
  email?: string | null;
  party_size: number;
  reservation_at: string;
  table_name: string;
  special_request?: string | null;
  duration_minutes: number;
}

export interface ReservationDetailsResponse {
  status: string;
  reservation: AdminReservation;
}

export interface UpdateReservationStatusResponse {
  status: string;
  message: string;
  reservation: AdminReservation;
}

function getAuthHeaders(): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  if (!token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || "Something went wrong. Please try again."
    );
  }

  return data as T;
}

// GET: Retrieve reservations with optional filters
export async function getAdminReservations(filters?: {
  status?: ReservationStatus | "";
  date?: string;
  search?: string;
}): Promise<AdminReservationsResponse> {
  const params = new URLSearchParams();

  if (filters?.status) {
    params.append("status", filters.status);
  }

  if (filters?.date) {
    params.append("date", filters.date);
  }

  if (filters?.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/admin/reservations${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse<AdminReservationsResponse>(response);
}

// GET: Retrieve individual reservation details
export async function getAdminReservationDetails(
  reservationId: string
): Promise<AdminReservation> {
  const response = await fetch(
    `${API_URL}/api/admin/reservations/${encodeURIComponent(reservationId)}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  const data =
    await handleResponse<ReservationDetailsResponse>(response);

  return data.reservation;
}

// POST: Create a reservation using the existing Staff/Admin endpoint
export async function createAdminReservation(
  payload: ReservationPayload
): Promise<void> {
  const response = await fetch(
    `${API_URL}/api/reservations`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    }
  );

  await handleResponse<unknown>(response);
}

// PATCH: Update reservation status
export async function updateAdminReservationStatus(
  reservationId: string,
  status: ReservationStatus
): Promise<AdminReservation> {
  const response = await fetch(
    `${API_URL}/api/admin/reservations/${encodeURIComponent(reservationId)}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    }
  );

  const data =
    await handleResponse<UpdateReservationStatusResponse>(response);

  return data.reservation;
}

// DELETE: Delete a reservation
export async function deleteAdminReservation(
  reservationId: string
): Promise<void> {
  const response = await fetch(
    `${API_URL}/api/admin/reservations/${encodeURIComponent(reservationId)}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  await handleResponse<unknown>(response);
}
