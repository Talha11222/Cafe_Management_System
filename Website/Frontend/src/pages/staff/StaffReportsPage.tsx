
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getStaffOrders,
  type StaffOrder,
} from "../../services/staffApi";

import "./StaffReportsPage.css";

type DateFilter = "today" | "week" | "month" | "all";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

function getLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function StaffReportsPage() {
  const [orders, setOrders] = useState<StaffOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("week");

  const loadReports = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getStaffOrders();
      setOrders(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load reports."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const reportOrders = useMemo(() => {
    const now = new Date();

    const today = getLocalDate(now);

    const startOfWeek = new Date(now);
    const day = (now.getDay() + 6) % 7;
    startOfWeek.setDate(now.getDate() - day);
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    return orders.filter((order) => {
      const createdDate = new Date(order.created_at);

      if (Number.isNaN(createdDate.getTime())) {
        return false;
      }

      if (dateFilter === "all") return true;

      if (dateFilter === "today") {
        return getLocalDate(createdDate) === today;
      }

      if (dateFilter === "week") {
        return createdDate >= startOfWeek;
      }

      return createdDate >= startOfMonth;
    });
  }, [orders, dateFilter]);

  const stats = useMemo(() => {
    const validOrders = reportOrders.filter(
      (order) => order.status !== "Cancelled"
    );

    const paidOrders = validOrders.filter(
      (order) => order.payment_status === "Paid"
    );

    const unpaidOrders = validOrders.filter(
      (order) => order.payment_status === "Unpaid"
    );

    const completedOrders = reportOrders.filter(
      (order) => order.status === "Completed"
    );

    const revenue = paidOrders.reduce(
      (sum, order) => sum + order.total,
      0
    );

    const pendingOrders = reportOrders.filter(
      (order) => order.status === "Pending"
    );

    const cancelledOrders = reportOrders.filter(
      (order) => order.status === "Cancelled"
    );

    return {
      total: reportOrders.length,
      revenue,
      paid: paidOrders.length,
      unpaid: unpaidOrders.length,
      completed: completedOrders.length,
      pending: pendingOrders.length,
      cancelled: cancelledOrders.length,
    };
  }, [reportOrders]);

  const dailySales = useMemo(() => {
    const days = dateFilter === "today" ? 1 :
      dateFilter === "month" ? 30 :
      dateFilter === "all" ? 7 : 7;

    const result: {
      label: string;
      date: string;
      revenue: number;
      orders: number;
    }[] = [];

    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(now.getDate() - i);

      const dateKey = getLocalDate(date);

      const dayOrders = reportOrders.filter(
        (order) =>
          getLocalDate(new Date(order.created_at)) === dateKey &&
          order.status !== "Cancelled"
      );

      const revenue = dayOrders
        .filter((order) => order.payment_status === "Paid")
        .reduce((sum, order) => sum + order.total, 0);

      result.push({
        date: dateKey,
        label: date.toLocaleDateString("en-PK", {
          day: "numeric",
          month: "short",
        }),
        revenue,
        orders: dayOrders.length,
      });
    }

    return result;
  }, [reportOrders, dateFilter]);

  const maxRevenue = Math.max(
    ...dailySales.map((day) => day.revenue),
    1
  );

  const handleExport = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Date",
      "Order Type",
      "Total (PKR)",
      "Payment Status",
      "Order Status",
    ];

    const rows = reportOrders.map((order) => [
      order.order_id,
      order.customer.name,
      order.created_at,
      order.order_type,
      order.total,
      order.payment_status,
      order.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "cafe-house-staff-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <main className="staff-reports-page">
      <header className="staff-reports-header">
        <Link to="/staff/dashboard" className="staff-reports-brand">
          <span className="staff-reports-brand-icon">
            <BarChart3 size={21} />
          </span>

          <span>
            <strong>CAFE HOUSE</strong>
            <small>STAFF WORKSPACE</small>
          </span>
        </Link>

        <Link to="/staff/dashboard" className="staff-reports-back">
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      </header>

      <div className="staff-reports-container">
        <section className="staff-reports-intro">
          <div>
            <div className="staff-reports-eyebrow">
              <span />
              BUSINESS PERFORMANCE
            </div>

            <h1>
              Staff <em>Reports.</em>
            </h1>

            <p>
              Track café sales, payments and order performance.
            </p>
          </div>

          <div className="staff-reports-actions">
            <button
              className="staff-reports-refresh"
              onClick={() => void loadReports(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "reports-spinning" : ""}
              />
              Refresh
            </button>

            <button
              className="staff-reports-export"
              onClick={handleExport}
              disabled={loading || reportOrders.length === 0}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
        </section>

        <section className="staff-reports-filter">
          <div className="staff-reports-filter-title">
            <CalendarDays size={17} />
            <span>Report Period</span>
          </div>

          <div className="staff-reports-filter-options">
            {(
              [
                ["today", "Today"],
                ["week", "This Week"],
                ["month", "This Month"],
                ["all", "All Time"],
              ] as [DateFilter, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                className={dateFilter === value ? "active" : ""}
                onClick={() => setDateFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="staff-reports-error">
            <XCircle size={17} />
            {error}
            <button onClick={() => void loadReports()}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="staff-reports-loading">
            <RefreshCw className="reports-spinning" size={28} />
            <p>Preparing your reports...</p>
          </div>
        ) : (
          <>
            <section className="staff-reports-section">
              <div className="staff-reports-section-heading">
                <div>
                  <span>PERFORMANCE OVERVIEW</span>
                  <h2>Sales Summary</h2>
                </div>
              </div>

              <div className="staff-reports-stats">
                <article className="staff-reports-stat">
                  <div className="staff-reports-stat-icon">
                    <Wallet size={19} />
                  </div>
                  <span>Paid Revenue</span>
                  <strong>{formatCurrency(stats.revenue)}</strong>
                  <small>From paid, non-cancelled orders</small>
                </article>

                <article className="staff-reports-stat">
                  <div className="staff-reports-stat-icon">
                    <ShoppingBag size={19} />
                  </div>
                  <span>Total Orders</span>
                  <strong>{stats.total}</strong>
                  <small>Including cancelled orders</small>
                </article>

                <article className="staff-reports-stat">
                  <div className="staff-reports-stat-icon">
                    <CheckCircle2 size={19} />
                  </div>
                  <span>Completed Orders</span>
                  <strong>{stats.completed}</strong>
                  <small>Successfully completed orders</small>
                </article>

                <article className="staff-reports-stat">
                  <div className="staff-reports-stat-icon">
                    <CreditCard size={19} />
                  </div>
                  <span>Unpaid Orders</span>
                  <strong>{stats.unpaid}</strong>
                  <small>Awaiting payment confirmation</small>
                </article>
              </div>
            </section>

            <section className="staff-reports-main-grid">
              <article className="staff-reports-chart-panel">
                <div className="staff-reports-panel-heading">
                  <div>
                    <span>PAID SALES TREND</span>
                    <h2>Daily Revenue</h2>
                  </div>
                  <TrendingUp size={21} />
                </div>

                <div className="staff-reports-chart">
                  {dailySales.map((day) => (
                    <div className="staff-reports-chart-column" key={day.date}>
                      <strong>
                        {day.revenue > 0
                          ? formatCurrency(day.revenue)
                          : "—"}
                      </strong>

                      <div className="staff-reports-bar-area">
                        <div
                          className="staff-reports-bar"
                          style={{
                            height: `${Math.max(
                              day.revenue > 0
                                ? (day.revenue / maxRevenue) * 100
                                : 0,
                              day.revenue > 0 ? 5 : 0
                            )}%`,
                          }}
                        />
                      </div>

                      <span>{day.label}</span>
                      <small>{day.orders} orders</small>
                    </div>
                  ))}
                </div>
              </article>

              <article className="staff-reports-breakdown">
                <div className="staff-reports-panel-heading">
                  <div>
                    <span>ORDER DISTRIBUTION</span>
                    <h2>Order Status</h2>
                  </div>
                  <BarChart3 size={21} />
                </div>

                <div className="staff-reports-status-list">
                  <div>
                    <span><Clock3 size={16} /> Pending</span>
                    <strong>{stats.pending}</strong>
                  </div>

                  <div>
                    <span><CheckCircle2 size={16} /> Completed</span>
                    <strong>{stats.completed}</strong>
                  </div>

                  <div>
                    <span><XCircle size={16} /> Cancelled</span>
                    <strong>{stats.cancelled}</strong>
                  </div>

                  <div>
                    <span><CreditCard size={16} /> Paid</span>
                    <strong>{stats.paid}</strong>
                  </div>

                  <div>
                    <span><Wallet size={16} /> Unpaid</span>
                    <strong>{stats.unpaid}</strong>
                  </div>
                </div>
              </article>
            </section>

            <section className="staff-reports-table-panel">
              <div className="staff-reports-panel-heading">
                <div>
                  <span>TRANSACTION HISTORY</span>
                  <h2>Report Orders</h2>
                </div>

                <span className="staff-reports-record-count">
                  {reportOrders.length} records
                </span>
              </div>

              {reportOrders.length === 0 ? (
                <div className="staff-reports-empty">
                  <ShoppingBag size={30} />
                  <h3>No orders in this period</h3>
                  <p>Orders will appear here when customers place them.</p>
                </div>
              ) : (
                <div className="staff-reports-table-wrapper">
                  <table className="staff-reports-table">
                    <thead>
                      <tr>
                        <th>ORDER ID</th>
                        <th>CUSTOMER</th>
                        <th>DATE</th>
                        <th>TYPE</th>
                        <th>AMOUNT</th>
                        <th>PAYMENT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {reportOrders.map((order) => (
                        <tr key={order.order_id}>
                          <td><strong>{order.order_id}</strong></td>
                          <td>{order.customer.name}</td>
                          <td>
                            {new Date(order.created_at).toLocaleDateString(
                              "en-PK"
                            )}
                          </td>
                          <td>{order.order_type}</td>
                          <td className="staff-reports-amount">
                            {formatCurrency(order.total)}
                          </td>
                          <td>
                            <span
                              className={`staff-reports-payment ${
                                order.payment_status === "Paid"
                                  ? "paid"
                                  : "unpaid"
                              }`}
                            >
                              {order.payment_status}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`staff-reports-order-status status-${order.status.toLowerCase()}`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        <footer className="staff-reports-footer">
          <span>CAFE HOUSE</span>
          <span>STAFF REPORTS · PERFORMANCE OVERVIEW</span>
        </footer>
      </div>
    </main>
  );
}

export default StaffReportsPage;
