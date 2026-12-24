
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coffee,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getStaffOrders,
  updateStaffOrderStatus,
  updateStaffPaymentStatus,
  type StaffOrder,
} from "../../services/staffApi";

import "./StaffOrdersPage.css";

type OrderFilter =
  | "All"
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Completed"
  | "Cancelled";

const filters: OrderFilter[] = [
  "All",
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const statuses: StaffOrder["status"][] = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const paymentStatuses: StaffOrder["payment_status"][] = [
  "Unpaid",
  "Paid",
];

function formatDate(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState<StaffOrder[]>([]);
  const [selectedFilter, setSelectedFilter] =
    useState<OrderFilter>("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] =
    useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getStaffOrders();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesFilter =
        selectedFilter === "All" ||
        order.status === selectedFilter;

      const searchableText = [
        order.order_id,
        order.customer.name,
        order.customer.phone,
        order.order_type,
        order.status,
        order.payment_status,
        ...order.items.map((item) => item.name),
      ]
        .join(" ")
        .toLowerCase();

      return matchesFilter && searchableText.includes(query);
    });
  }, [orders, selectedFilter, search]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "Pending").length,
      preparing: orders.filter((order) => order.status === "Preparing").length,
      ready: orders.filter((order) => order.status === "Ready").length,
      completed: orders.filter((order) => order.status === "Completed").length,
    };
  }, [orders]);

  // Update order preparation status
  const handleStatusChange = async (
    orderId: string,
    newStatus: StaffOrder["status"]
  ) => {
    setUpdatingId(orderId);
    setError("");
    setSuccessMessage("");

    try {
      const updatedOrder = await updateStaffOrderStatus(
        orderId,
        newStatus
      );

      setOrders((previous) =>
        previous.map((order) =>
          order.order_id === orderId ? updatedOrder : order
        )
      );

      setSuccessMessage(`Order ${orderId} updated to ${newStatus}.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Update payment status
  const handlePaymentChange = async (
    orderId: string,
    newPaymentStatus: StaffOrder["payment_status"]
  ) => {
    setUpdatingPaymentId(orderId);
    setError("");
    setSuccessMessage("");

    try {
      const updatedOrder = await updateStaffPaymentStatus(
        orderId,
        newPaymentStatus
      );

      setOrders((previous) =>
        previous.map((order) =>
          order.order_id === orderId ? updatedOrder : order
        )
      );

      setSuccessMessage(
        `Payment for order ${orderId} updated to ${newPaymentStatus}.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update payment status."
      );
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  return (
    <main className="staff-orders-page">
      <header className="staff-orders-header">
        <Link to="/" className="staff-orders-brand">
          <span className="staff-brand-icon">
            <Coffee size={23} />
          </span>

          <span>
            <strong>CAFE HOUSE</strong>
            <small>STAFF MANAGEMENT</small>
          </span>
        </Link>

        <Link to="/" className="staff-exit-link">
          <ArrowLeft size={16} />
          Back to Website
        </Link>
      </header>

      <div className="staff-orders-container">
        <section className="staff-orders-intro">
          <div>
            <span className="staff-eyebrow">
              <span />
              CAFE OPERATIONS
            </span>

            <h1>Manage <em>Orders.</em></h1>

            <p>
              Keep every order moving and every customer happy.
            </p>
          </div>

          <button
            type="button"
            className="staff-refresh-button"
            onClick={() => void loadOrders()}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "staff-spinning" : ""}
            />
            Refresh Orders
          </button>
        </section>

        <section className="staff-order-stats">
          <div className="staff-stat-card">
            <span className="staff-stat-icon">
              <ShoppingBag size={20} />
            </span>
            <span className="staff-stat-label">Total Orders</span>
            <strong>{counts.total}</strong>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">
              <Clock3 size={20} />
            </span>
            <span className="staff-stat-label">Pending</span>
            <strong>{counts.pending}</strong>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">
              <Coffee size={20} />
            </span>
            <span className="staff-stat-label">Preparing</span>
            <strong>{counts.preparing}</strong>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">
              <Package size={20} />
            </span>
            <span className="staff-stat-label">Ready</span>
            <strong>{counts.ready}</strong>
          </div>

          <div className="staff-stat-card">
            <span className="staff-stat-icon">
              <CheckCircle2 size={20} />
            </span>
            <span className="staff-stat-label">Completed</span>
            <strong>{counts.completed}</strong>
          </div>
        </section>

        <section className="staff-orders-content">
          <div className="staff-orders-toolbar">
            <div>
              <span className="staff-toolbar-eyebrow">
                ORDER MANAGEMENT
              </span>
              <h2>Customer Orders</h2>
            </div>

            <label className="staff-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search orders, customers..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          <div className="staff-order-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={
                  selectedFilter === filter ? "active" : ""
                }
                onClick={() => setSelectedFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {error && (
            <div className="staff-feedback staff-error" role="alert">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="staff-feedback staff-success" role="status">
              {successMessage}
            </div>
          )}

          {loading ? (
            <div className="staff-orders-message">
              <RefreshCw className="staff-spinning" size={25} />
              <p>Loading customer orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="staff-orders-message">
              <ShoppingBag size={34} />
              <h3>No orders found</h3>
              <p>
                {orders.length === 0
                  ? "Customer orders will appear here when they are placed."
                  : "Try another search or order status filter."}
              </p>
            </div>
          ) : (
            <div className="staff-orders-list">
              {filteredOrders.map((order) => (
                <article
                  className="staff-order-card"
                  key={order.order_id}
                >
                  <div className="staff-order-card-top">
                    <div>
                      <span className="staff-order-id">
                        ORDER #{order.order_id}
                      </span>
                      <div className="staff-order-date">
                        <CalendarDays size={14} />
                        {formatDate(order.created_at)}
                      </div>
                    </div>

                    <span
                      className={`staff-status-badge status-${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="staff-order-main">
                    <div className="staff-order-customer">
                      <h3>{order.customer.name}</h3>

                      <span>
                        <Phone size={14} />
                        {order.customer.phone}
                      </span>

                      {order.customer.email && (
                        <span>{order.customer.email}</span>
                      )}
                    </div>

                    <div className="staff-order-type">
                      {order.order_type === "delivery" ? (
                        <Truck size={19} />
                      ) : (
                        <MapPin size={19} />
                      )}

                      <div>
                        <strong>
                          {order.order_type === "delivery"
                            ? "Home Delivery"
                            : "Café Pickup"}
                        </strong>
                        {order.delivery_address && (
                          <small>{order.delivery_address}</small>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="staff-order-items">
                    <strong>Order Items</strong>

                    {order.items.map((item) => (
                      <div
                        className="staff-order-item"
                        key={item.id}
                      >
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <strong>
                          Rs. {item.line_total.toLocaleString("en-PK")}
                        </strong>
                      </div>
                    ))}
                  </div>

                  {order.instructions && (
                    <div className="staff-order-instructions">
                      <strong>Customer Instructions:</strong>
                      <p>{order.instructions}</p>
                    </div>
                  )}

                  <div className="staff-order-bottom">
                    <div className="staff-payment-info">
                      <span>Payment</span>
                      <strong>{order.payment_method}</strong>

                      <small
                        className={
                          order.payment_status === "Paid"
                            ? "payment-paid"
                            : "payment-unpaid"
                        }
                      >
                        {order.payment_status}
                      </small>
                    </div>

                    <div className="staff-order-total">
                      <span>Order Total</span>
                      <strong>
                        Rs. {order.total.toLocaleString("en-PK")}
                      </strong>
                    </div>

                    <label className="staff-status-control">
                      <span>Update Status</span>
                      <select
                        value={order.status}
                        disabled={updatingId === order.order_id}
                        onChange={(event) =>
                          void handleStatusChange(
                            order.order_id,
                            event.target.value as StaffOrder["status"]
                          )
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="staff-status-control">
                      <span>Update Payment</span>
                      <select
                        value={order.payment_status}
                        disabled={
                          updatingPaymentId === order.order_id
                        }
                        onChange={(event) =>
                          void handlePaymentChange(
                            order.order_id,
                            event.target.value as StaffOrder["payment_status"]
                          )
                        }
                      >
                        {paymentStatuses.map((paymentStatus) => (
                          <option
                            key={paymentStatus}
                            value={paymentStatus}
                          >
                            {paymentStatus}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="staff-orders-footer">
          <span>CAFE HOUSE</span>
          <span>GOOD COFFEE. GOOD SERVICE.</span>
        </footer>
      </div>
    </main>
  );
}
