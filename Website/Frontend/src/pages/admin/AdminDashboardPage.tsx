
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Coffee,
  ShoppingBag,
  Wallet,
  Clock3,
  Package,
  Users,
  TrendingUp,
  RefreshCw,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Armchair,
  Menu,
  X,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import {
  getStaffOrders,
  type StaffOrder,
} from "../../services/staffApi";

import "./AdminDashboardPage.css";

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

const adminNavigation = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
    available: true,
  },
  {
    label: "Menu Management",
    icon: Coffee,
    path: "/admin/menu",
    available: true,
  },
  {
    label: "Inventory Management",
    icon: Package,
    path: "/admin/inventory",
    available: true,
  },
  {
    label: "Staff Accounts",
    icon: Users,
    path: "/admin/staff",
    available: true,
  },
  {
    label: "Reservations",
    icon: CalendarDays,
    path: "/admin/reservations",
    available: true,
  },
  {
    label: "Table Management",
    icon: Armchair,
    path: "/admin/tables",
    available: true,
  },
  {
    label: "AI Insights & ML",
    icon: Sparkles,
    path: "/admin/ai-insights",
    available: true,
  },
  {
    label: "Financial Reports",
    icon: TrendingUp,
    path: "/admin/reports",
    available: false,
  },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<StaffOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          : "Unable to load business information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const stats = useMemo(() => {
    const activeOrders = orders.filter(
      (order) => order.status !== "Cancelled"
    );

    const paidOrders = activeOrders.filter(
      (order) => order.payment_status === "Paid"
    );

    return {
      totalOrders: orders.length,

      paidRevenue: paidOrders.reduce(
        (total, order) => total + order.total,
        0
      ),

      pendingOrders: activeOrders.filter(
        (order) => order.status === "Pending"
      ).length,

      activeOrders: activeOrders.filter(
        (order) =>
          order.status === "Preparing" ||
          order.status === "Ready"
      ).length,

      unpaidOrders: activeOrders.filter(
        (order) => order.payment_status === "Unpaid"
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

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="admin-dashboard-page">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">
          <span className="admin-dashboard-brand-icon">
            <Coffee size={23} />
          </span>

          <span>
            <strong>CAFE HOUSE</strong>
            <small>ADMINISTRATION</small>
          </span>

          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="admin-sidebar-navigation">
          {adminNavigation.map((item) => {
            const Icon = item.icon;

            if (item.available) {
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`admin-sidebar-link ${
                    item.path === "/admin/dashboard"
                      ? "admin-sidebar-link-active"
                      : ""
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <div
                key={item.label}
                className="admin-sidebar-link admin-sidebar-link-disabled"
                aria-disabled="true"
                title="This module will be implemented in a later step."
              >
                <Icon size={18} />
                <span>{item.label}</span>
                <small>SOON</small>
              </div>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-account">
            <span className="admin-sidebar-account-icon">
              <Users size={17} />
            </span>

            <div>
              <strong>{user?.full_name || "Administrator"}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            type="button"
            className="admin-sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-dashboard-main">
        <header className="admin-dashboard-header">
          <button
            type="button"
            className="admin-sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="admin-dashboard-header-title">
            <span>CAFE HOUSE</span>
            <small>BUSINESS MANAGEMENT</small>
          </div>

          <div className="admin-dashboard-header-actions">
            <div className="admin-dashboard-user">
              <span className="admin-dashboard-user-icon">
                <Users size={17} />
              </span>
              <span>{user?.full_name || "Administrator"}</span>
            </div>

            <button
              type="button"
              className="admin-dashboard-logout"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <div className="admin-dashboard-container">
          <section className="admin-dashboard-welcome">
            <div>
              <span className="admin-dashboard-eyebrow">
                <LayoutDashboard size={14} />
                BUSINESS OVERVIEW
              </span>

              <h1>
                Welcome back,{" "}
                <em>{user?.full_name || "Administrator"}.</em>
              </h1>

              <p>
                Manage your café, monitor business performance and
                oversee daily operations.
              </p>
            </div>

            <button
              type="button"
              className="admin-dashboard-refresh"
              onClick={() => void loadDashboard()}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={
                  loading ? "admin-dashboard-spinning" : ""
                }
              />
              Refresh
            </button>
          </section>

          {error && (
            <div className="admin-dashboard-error" role="alert">
              {error}
            </div>
          )}

          <section className="admin-dashboard-overview">
            <div className="admin-dashboard-section-heading">
              <span>LIVE BUSINESS INFORMATION</span>
              <h2>Business Overview</h2>
            </div>

            <div className="admin-dashboard-stats">
              <article className="admin-dashboard-stat">
                <span className="admin-dashboard-stat-icon">
                  <ShoppingBag size={21} />
                </span>
                <small>Total Orders</small>
                <strong>{loading ? "—" : stats.totalOrders}</strong>
                <span>All recorded orders</span>
              </article>

              <article className="admin-dashboard-stat">
                <span className="admin-dashboard-stat-icon">
                  <Wallet size={21} />
                </span>
                <small>Paid Revenue</small>
                <strong className="admin-dashboard-revenue">
                  {loading ? "—" : formatCurrency(stats.paidRevenue)}
                </strong>
                <span>Confirmed payments only</span>
              </article>

              <article className="admin-dashboard-stat">
                <span className="admin-dashboard-stat-icon">
                  <Clock3 size={21} />
                </span>
                <small>Pending Orders</small>
                <strong>{loading ? "—" : stats.pendingOrders}</strong>
                <span>Awaiting preparation</span>
              </article>

              <article className="admin-dashboard-stat">
                <span className="admin-dashboard-stat-icon">
                  <TrendingUp size={21} />
                </span>
                <small>Active Orders</small>
                <strong>{loading ? "—" : stats.activeOrders}</strong>
                <span>Preparing or ready</span>
              </article>
            </div>
          </section>

          <section className="admin-dashboard-lower">
            <article className="admin-dashboard-panel">
              <div className="admin-dashboard-panel-heading">
                <div>
                  <span>ORDER MANAGEMENT</span>
                  <h2>Order Summary</h2>
                </div>
                <ClipboardList size={22} />
              </div>

              <div className="admin-dashboard-summary-row">
                <span>Pending Orders</span>
                <strong>
                  {loading ? "—" : stats.pendingOrders}
                </strong>
              </div>

              <div className="admin-dashboard-summary-row">
                <span>Preparing / Ready</span>
                <strong>
                  {loading ? "—" : stats.activeOrders}
                </strong>
              </div>

              <div className="admin-dashboard-summary-row">
                <span>Unpaid Orders</span>
                <strong>
                  {loading ? "—" : stats.unpaidOrders}
                </strong>
              </div>

              <p className="admin-dashboard-order-note">
                Order information is retrieved from the café database.
              </p>
            </article>

            <article className="admin-dashboard-panel admin-dashboard-modules">
              <div className="admin-dashboard-panel-heading">
                <div>
                  <span>ADMINISTRATION</span>
                  <h2>Management Modules</h2>
                </div>
                <Coffee size={22} />
              </div>

              <Link
                to="/admin/menu"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <Coffee size={18} />
                </span>
                <div>
                  <strong>Menu Management</strong>
                  <small>Manage café products and prices</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
              </Link>

              <Link
                to="/admin/inventory"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <Package size={18} />
                </span>
                <div>
                  <strong>Inventory Management</strong>
                  <small>Control stock and supplies</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
                <ArrowUpRight size={15} />
              </Link>

              <Link
                to="/admin/staff"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <Users size={18} />
                </span>
                <div>
                  <strong>Staff Accounts</strong>
                  <small>Create and manage staff access</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
                <ArrowUpRight size={15} />
              </Link>

              <Link
                to="/admin/reservations"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <CalendarDays size={18} />
                </span>
                <div>
                  <strong>Reservations Management</strong>
                  <small>Manage customer bookings and tables</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
                <ArrowUpRight size={15} />
              </Link>

              {/* Table Management */}
              <Link
                to="/admin/tables"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <Armchair size={18} />
                </span>
                <div>
                  <strong>Table Management</strong>
                  <small>Manage café tables and their availability</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
                <ArrowUpRight size={15} />
              </Link>

              <Link
                to="/admin/ai-insights"
                className="admin-dashboard-module-row admin-dashboard-module-link"
              >
                <span className="admin-dashboard-module-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <strong>AI Insights, ML &amp; Vision Audit</strong>
                  <small>7-day forecasts, margin advice &amp; YOLO stock count</small>
                </div>
                <span className="admin-dashboard-module-status">
                  <CheckCircle2 size={15} /> Available
                </span>
                <ArrowUpRight size={15} />
              </Link>

              <div className="admin-dashboard-module-row">
                <span className="admin-dashboard-module-icon">
                  <TrendingUp size={18} />
                </span>
                <div>
                  <strong>Financial Reports</strong>
                  <small>Review revenue and expenses</small>
                </div>
                <span className="admin-dashboard-module-status">
                  Next
                </span>
              </div>
            </article>
          </section>

          <section className="admin-dashboard-recent">
            <div className="admin-dashboard-recent-heading">
              <div>
                <span>RECENT BUSINESS ACTIVITY</span>
                <h2>Latest Orders</h2>
              </div>
            </div>

            {loading ? (
              <div className="admin-dashboard-empty">
                <RefreshCw
                  className="admin-dashboard-spinning"
                  size={23}
                />
                <p>Loading orders...</p>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="admin-dashboard-empty">
                <ShoppingBag size={28} />
                <h3>No orders recorded</h3>
                <p>Customer orders will appear here.</p>
              </div>
            ) : (
              <div className="admin-dashboard-table-wrapper">
                <table className="admin-dashboard-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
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
                        <td>{formatCurrency(order.total)}</td>
                        <td>{order.status}</td>
                        <td>{order.payment_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="admin-dashboard-footer">
            <span>CAFE HOUSE</span>
            <span>ADMINISTRATION WORKSPACE</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
