
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coffee,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
  Armchair,
  UserRound,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getStaffOrders,
  type StaffOrder,
} from "../../services/staffApi";

import "./StaffDashboardPage.css";

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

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

export default function StaffDashboardPage() {
  const [orders, setOrders] = useState<StaffOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getStaffOrders();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();

    const todaysOrders = orders.filter(
      (order) =>
        new Date(order.created_at).toDateString() === today
    );

    const paidOrders = todaysOrders.filter(
      (order) =>
        order.payment_status === "Paid" &&
        order.status !== "Cancelled"
    );

    return {
      todayOrders: todaysOrders.length,

      todayRevenue: paidOrders.reduce(
        (total, order) => total + order.total,
        0
      ),

      pending: orders.filter(
        (order) => order.status === "Pending"
      ).length,

      preparing: orders.filter(
        (order) => order.status === "Preparing"
      ).length,

      ready: orders.filter(
        (order) => order.status === "Ready"
      ).length,

      unpaid: orders.filter(
        (order) =>
          order.payment_status === "Unpaid" &&
          order.status !== "Cancelled"
      ).length,
    };
  }, [orders]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        )
        .slice(0, 5),
    [orders]
  );

  return (
    <main className="staff-dashboard-page">
      {/* Header */}
      <header className="staff-dashboard-header">
        <Link to="/staff/dashboard" className="staff-dashboard-brand">
          <span className="staff-dashboard-brand-icon">
            <Coffee size={23} />
          </span>

          <span>
            <strong>CAFE HOUSE</strong>
            <small>STAFF WORKSPACE</small>
          </span>
        </Link>

        <div className="staff-dashboard-header-actions">
          <Link
            to="/staff/profile"
            className="staff-dashboard-profile-link"
            title="My Profile"
            aria-label="Open Staff Profile"
          >
            <UserRound size={19} />
            <span>My Profile</span>
          </Link>

          <Link to="/" className="staff-dashboard-exit">
            Back to Website
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <div className="staff-dashboard-container">
        {/* Welcome */}
        <section className="staff-dashboard-welcome">
          <div>
            <span className="staff-dashboard-eyebrow">
              <span />
              STAFF OVERVIEW
            </span>

            <h1>
              Welcome to your <em>Workspace.</em>
            </h1>

            <p>
              Manage daily café operations and keep service running smoothly.
            </p>
          </div>

          <button
            type="button"
            className="staff-dashboard-refresh"
            onClick={() => void loadDashboard()}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "staff-dashboard-spinning" : ""}
            />
            Refresh
          </button>
        </section>

        {error && (
          <div className="staff-dashboard-error" role="alert">
            {error}
          </div>
        )}

        {/* Daily Statistics */}
        <section className="staff-dashboard-section">
          <div className="staff-dashboard-section-heading">
            <div>
              <span>YOUR DAILY PERFORMANCE</span>
              <h2>Today's Overview</h2>
            </div>
          </div>

          <div className="staff-dashboard-stats">
            <article className="staff-dashboard-stat">
              <span className="staff-dashboard-stat-icon">
                <ShoppingBag size={21} />
              </span>

              <span className="staff-dashboard-stat-label">
                Today's Orders
              </span>

              <strong>
                {loading ? "—" : stats.todayOrders}
              </strong>

              <small>Orders received today</small>
            </article>

            <article className="staff-dashboard-stat">
              <span className="staff-dashboard-stat-icon">
                <Wallet size={21} />
              </span>

              <span className="staff-dashboard-stat-label">
                Today's Revenue
              </span>

              <strong className="staff-dashboard-revenue">
                {loading ? "—" : formatCurrency(stats.todayRevenue)}
              </strong>

              <small>Confirmed paid orders only</small>
            </article>

            <article className="staff-dashboard-stat">
              <span className="staff-dashboard-stat-icon">
                <Clock3 size={21} />
              </span>

              <span className="staff-dashboard-stat-label">
                Pending Orders
              </span>

              <strong>
                {loading ? "—" : stats.pending}
              </strong>

              <small>Awaiting preparation</small>
            </article>

            <article className="staff-dashboard-stat">
              <span className="staff-dashboard-stat-icon">
                <Coffee size={21} />
              </span>

              <span className="staff-dashboard-stat-label">
                Preparing Orders
              </span>

              <strong>
                {loading ? "—" : stats.preparing}
              </strong>

              <small>Currently being prepared</small>
            </article>
          </div>
        </section>

        {/* Kitchen Overview and Quick Actions */}
        <section className="staff-dashboard-middle">
          <article className="staff-dashboard-status-panel">
            <div className="staff-dashboard-panel-heading">
              <div>
                <span>ORDER PROGRESS</span>
                <h2>Kitchen Overview</h2>
              </div>

              <Coffee size={21} />
            </div>

            <div className="staff-dashboard-progress-list">
              <div>
                <span>
                  <Clock3 size={16} />
                  Pending
                </span>
                <strong>{loading ? "—" : stats.pending}</strong>
              </div>

              <div>
                <span>
                  <Coffee size={16} />
                  Preparing
                </span>
                <strong>{loading ? "—" : stats.preparing}</strong>
              </div>

              <div>
                <span>
                  <Package size={16} />
                  Ready for Collection
                </span>
                <strong>{loading ? "—" : stats.ready}</strong>
              </div>

              <div>
                <span>
                  <Wallet size={16} />
                  Unpaid Orders
                </span>
                <strong>{loading ? "—" : stats.unpaid}</strong>
              </div>
            </div>

            <Link
              to="/staff/orders"
              className="staff-dashboard-panel-link"
            >
              Manage All Orders
              <ArrowRight size={16} />
            </Link>
          </article>

          <article className="staff-dashboard-quick-panel">
            <span className="staff-dashboard-quick-eyebrow">
              WORKSPACE SHORTCUTS
            </span>

            <h2>Quick Actions</h2>

            <p>
              Access your essential staff operations.
            </p>

            <Link
              to="/staff/orders"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <ShoppingBag size={19} />
              </span>

              <span>
                <strong>Manage Orders</strong>
                <small>View and update customer orders</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/staff/reservations"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <CalendarDays size={19} />
              </span>

              <span>
                <strong>Manage Reservations</strong>
                <small>View and manage guest bookings</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/staff/tables"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <Armchair size={19} />
              </span>

              <span>
                <strong>Manage Tables</strong>
                <small>Check availability and update table status</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/staff/inventory"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <Package size={19} />
              </span>

              <span>
                <strong>View Inventory</strong>
                <small>Monitor stock and report shortages</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/staff/reports"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <TrendingUp size={19} />
              </span>

              <span>
                <strong>Staff Reports</strong>
                <small>View sales and order performance</small>
              </span>

              <ArrowRight size={17} />
            </Link>

            <Link
              to="/staff/ai-assistant"
              className="staff-dashboard-action"
            >
              <span className="staff-dashboard-action-icon">
                <Sparkles size={19} />
              </span>

              <span>
                <strong>Barista AI Copilot &amp; Shift Log</strong>
                <small>Live prep times, low-stock alerts &amp; handoff notes</small>
              </span>

              <ArrowRight size={17} />
            </Link>
          </article>
        </section>

        {/* Recent Orders */}
        <section className="staff-dashboard-recent">
          <div className="staff-dashboard-recent-heading">
            <div>
              <span>LIVE ORDER ACTIVITY</span>
              <h2>Recent Orders</h2>
            </div>

            <Link to="/staff/orders">
              View All Orders
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="staff-dashboard-empty">
              <RefreshCw
                className="staff-dashboard-spinning"
                size={23}
              />
              <p>Loading recent orders...</p>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="staff-dashboard-empty">
              <ShoppingBag size={30} />
              <h3>No orders yet</h3>
              <p>New customer orders will appear here.</p>
            </div>
          ) : (
            <div className="staff-dashboard-table-wrapper">
              <table className="staff-dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Order Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.order_id}>
                      <td>
                        <strong>{order.order_id}</strong>
                      </td>

                      <td>{order.customer.name}</td>

                      <td>{formatDate(order.created_at)}</td>

                      <td className="staff-dashboard-table-amount">
                        {formatCurrency(order.total)}
                      </td>

                      <td>
                        <span
                          className={`staff-dashboard-order-status status-${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`staff-dashboard-payment-status ${
                            order.payment_status === "Paid"
                              ? "paid"
                              : "unpaid"
                          }`}
                        >
                          {order.payment_status === "Paid" && (
                            <CheckCircle2 size={12} />
                          )}
                          {order.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="staff-dashboard-footer">
          <span>CAFE HOUSE</span>
          <span>GOOD COFFEE. GOOD SERVICE.</span>
        </footer>
      </div>
    </main>
  );
}
