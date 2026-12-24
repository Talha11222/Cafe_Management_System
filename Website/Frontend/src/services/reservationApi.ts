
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

export type ReservationStatus =
  | "Pending"
  | "Confirmed"
  | "Seated"
  | "Completed"
  | "Cancelled";

export type StaffReservation = {
  reservation_id: string;
  customer_name: string;
  phone: string;
  email?: string | null;
  party_size: number;
  reservation_at: string;
  table_name: string;
  special_request?: string | null;
  duration_minutes: number;
  status: ReservationStatus;
  created_at: string;
  updated_at: string;
};

export type CreateReservationPayload = {
  customer_name: string;
  phone: string;
  email?: string;
  party_size: number;
  reservation_at: string;
  table_name: string;
  special_request?: string;
  duration_minutes: number;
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

// Get all reservations.
export async function getReservations(): Promise<StaffReservation[]> {
  const response = await fetch(`${API_URL}/api/reservations`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse<{
    reservations: StaffReservation[];
  }>(response);

  return data.reservations;
}

// Create a reservation.
export async function createReservation(
  payload: CreateReservationPayload
): Promise<StaffReservation> {
  const response = await fetch(`${API_URL}/api/reservations`, {
    method: "POST",
    headers: getAuthHeaders(true),
    body: JSON.stringify(payload),
  });

  const data = await handleResponse<{
    reservation: StaffReservation;
  }>(response);

  return data.reservation;
}

// Update reservation status.
export async function updateReservationStatus(
  reservationId: string,
  status: ReservationStatus
): Promise<StaffReservation> {
  const response = await fetch(
    `${API_URL}/api/reservations/${encodeURIComponent(
      reservationId
    )}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ status }),
    }
  );

  const data = await handleResponse<{
    reservation: StaffReservation;
  }>(response);

  return data.reservation;
}
