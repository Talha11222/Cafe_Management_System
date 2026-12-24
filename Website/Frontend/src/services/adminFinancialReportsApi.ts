
const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export interface FinancialReportSummary {
  total_orders: number;
  paid_orders: number;
  unpaid_orders: number;
  total_revenue: number;
  unpaid_amount: number;
  average_order_value: number;
}

export interface PaymentMethods {
  "Cash on Delivery": number;
  "Cash at Pickup": number;
}

export interface OrderStatuses {
  Pending: number;
  Preparing: number;
  Ready: number;
  Completed: number;
}

export interface DailyRevenue {
  date: string;
  revenue: number;
}

export interface BestSellingItem {
  name: string;
  quantity_sold: number;
  revenue: number;
}

export interface FinancialReportsResponse {
  status: string;
  summary: FinancialReportSummary;
  payment_methods: PaymentMethods;
  order_statuses: OrderStatuses;
  daily_revenue: DailyRevenue[];
  best_selling_items: BestSellingItem[];
}

export interface FinancialReportFilters {
  start_date?: string;
  end_date?: string;
}

export async function getAdminFinancialReports(
  filters: FinancialReportFilters = {}
): Promise<FinancialReportsResponse> {
  const token = sessionStorage.getItem("cafe_access_token");

  if (!token) {
    throw new Error("Administrator session expired. Please log in again.");
  }

  const params = new URLSearchParams();

  if (filters.start_date) {
    params.append("start_date", filters.start_date);
  }

  if (filters.end_date) {
    params.append("end_date", filters.end_date);
  }

  const query = params.toString();

  const response = await fetch(
    `${API_URL}/api/admin/financial-reports${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Could not load financial reports."
    );
  }

  return data as FinancialReportsResponse;
}
