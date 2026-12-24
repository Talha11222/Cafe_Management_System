const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type CreateOrderPayload = {
  name: string;
  phone: string;
  email?: string;
  order_type: "delivery" | "pickup";
  delivery_address?: string;
  instructions?: string;
  items: { id: string; quantity: number }[];
};

export type CreatedOrder = {
  order_id: string;
  customer: {
    name: string;
    phone: string;
    email?: string | null;
  };
  order_type: "delivery" | "pickup";
  payment_method: string;
  payment_status: string;
  subtotal: number;
  total: number;
  status: string;
  created_at: string;
};

type CreateOrderResponse = {
  status: string;
  message: string;
  order: CreatedOrder;
};

export async function createOrder(
  payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      `Unable to reach the order server at ${API_URL}. Please ensure the backend server is running.`
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      typeof data?.detail === "string"
        ? data.detail
        : "Unable to place your order. Please try again.";

    throw new Error(errorMessage);
  }

  return data as CreateOrderResponse;
}