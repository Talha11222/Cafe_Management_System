
const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

// Automatically attach the logged-in user's JWT token.
function getAuthHeaders(includeJson = false): HeadersInit {
  const token = sessionStorage.getItem("cafe_access_token");

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Handle API responses consistently.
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

export type StaffOrder = {
  order_id: string;

  customer: {
    name: string;
    phone: string;
    email?: string | null;
  };

  order_type: "delivery" | "pickup";
  delivery_address?: string | null;
  instructions?: string | null;

  payment_method: string;
  payment_status: "Unpaid" | "Paid";
  paid_at?: string | null;
  payment_updated_at?: string | null;

  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    line_total: number;
  }[];

  subtotal: number;
  delivery_fee: number | null;
  total: number;

  status:
    | "Pending"
    | "Preparing"
    | "Ready"
    | "Completed"
    | "Cancelled";

  created_at: string;
};

type OrdersResponse = {
  status: string;
  total_orders: number;
  orders: StaffOrder[];
};

type UpdateOrderResponse = {
  status: string;
  message: string;
  order: StaffOrder;
};

// Get all customer orders.
export async function getStaffOrders(): Promise<StaffOrder[]> {
  const response = await fetch(`${API_URL}/api/orders`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await handleResponse<OrdersResponse>(response);

  return data.orders;
}

// Update order preparation status.
export async function updateStaffOrderStatus(
  orderId: string,
  status: StaffOrder["status"]
): Promise<StaffOrder> {
  const response = await fetch(
    `${API_URL}/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify({ status }),
    }
  );

  const data = await handleResponse<UpdateOrderResponse>(response);

  return data.order;
}

// Update payment status.
export async function updateStaffPaymentStatus(
  orderId: string,
  paymentStatus: StaffOrder["payment_status"]
): Promise<StaffOrder> {
  const response = await fetch(
    `${API_URL}/api/orders/${encodeURIComponent(orderId)}/payment`,
    {
      method: "PATCH",
      headers: getAuthHeaders(true),
      body: JSON.stringify({
        payment_status: paymentStatus,
      }),
    }
  );

  const data = await handleResponse<UpdateOrderResponse>(response);

  return data.order;
}
