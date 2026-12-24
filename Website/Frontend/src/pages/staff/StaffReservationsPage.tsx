
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  createReservation,
  getReservations,
  updateReservationStatus,
  type CreateReservationPayload,
  type ReservationStatus,
  type StaffReservation,
} from "../../services/reservationApi";

import "./StaffReservationsPage.css";

type FilterType = "All" | ReservationStatus;

const statuses: ReservationStatus[] = [
  "Pending",
  "Confirmed",
  "Seated",
  "Completed",
  "Cancelled",
];

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function toLocalDateTimeValue(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

const emptyForm = {
  customer_name: "",
  phone: "",
  email: "",
  party_size: "2",
  reservation_at: "",
  table_name: "",
  special_request: "",
  duration_minutes: "90",
};

function StaffReservationsPage() {
  const [reservations, setReservations] = useState<StaffReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [statusUpdating, setStatusUpdating] = useState("");

  const loadReservations = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");
      const data = await getReservations();
      setReservations(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reservations."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadReservations();
  }, [loadReservations]);

  const today = new Date().toDateString();

  const todayReservations = useMemo(
    () =>
      reservations.filter(
        (reservation) =>
          new Date(reservation.reservation_at).toDateString() === today &&
          reservation.status !== "Cancelled"
      ),
    [reservations, today]
  );

  const upcomingReservations = useMemo(
    () =>
      reservations.filter(
        (reservation) =>
          new Date(reservation.reservation_at).getTime() > Date.now() &&
          reservation.status !== "Cancelled" &&
          reservation.status !== "Completed"
      ),
    [reservations]
  );

  const filteredReservations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reservations.filter((reservation) => {
      const matchesFilter =
        filter === "All" || reservation.status === filter;

      const matchesSearch =
        !query ||
        reservation.customer_name.toLowerCase().includes(query) ||
        reservation.phone.toLowerCase().includes(query) ||
        reservation.table_name.toLowerCase().includes(query) ||
        reservation.reservation_id.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [reservations, search, filter]);

  const handleCreateReservation = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload: CreateReservationPayload = {
        customer_name: form.customer_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        party_size: Number(form.party_size),
        reservation_at: new Date(form.reservation_at).toISOString(),
        table_name: form.table_name.trim(),
        special_request: form.special_request.trim() || undefined,
        duration_minutes: Number(form.duration_minutes),
      };

      await createReservation(payload);

      setForm(emptyForm);
      setShowForm(false);
      setSuccess("Reservation created successfully.");
      await loadReservations(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create reservation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    reservationId: string,
    status: ReservationStatus
  ) => {
    try {
      setStatusUpdating(reservationId);
      setError("");
      setSuccess("");

      const updated = await updateReservationStatus(reservationId, status);

      setReservations((current) =>
        current.map((reservation) =>
          reservation.reservation_id === reservationId
            ? updated
            : reservation
        )
      );

      setSuccess("Reservation status updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update reservation."
      );
    } finally {
      setStatusUpdating("");
    }
  };

  return (
    <main className="staff-reservations-page">
      <div className="reservations-overlay" />

      <div className="reservations-content">
        <header className="reservations-header">
          <Link to="/staff/dashboard" className="reservations-back">
            <ArrowLeft size={18} />
            Dashboard
          </Link>

          <div className="reservations-brand">
            <span>CAFE HOUSE</span>
            <h1>Reservations</h1>
            <p>Every guest deserves a perfect seat.</p>
          </div>

          <button
            className="reservations-refresh"
            onClick={() => void loadReservations(true)}
            disabled={refreshing}
            aria-label="Refresh reservations"
          >
            <RefreshCw size={18} className={refreshing ? "spinning" : ""} />
          </button>
        </header>

        <section className="reservation-stats">
          <article className="reservation-stat-card">
            <div className="reservation-stat-icon">
              <CalendarDays />
            </div>
            <div>
              <span>Today's Reservations</span>
              <strong>{todayReservations.length}</strong>
            </div>
          </article>

          <article className="reservation-stat-card">
            <div className="reservation-stat-icon">
              <Clock3 />
            </div>
            <div>
              <span>Upcoming Reservations</span>
              <strong>{upcomingReservations.length}</strong>
            </div>
          </article>

          <article className="reservation-stat-card">
            <div className="reservation-stat-icon">
              <Users />
            </div>
            <div>
              <span>Total Guests Today</span>
              <strong>
                {todayReservations.reduce(
                  (total, reservation) => total + reservation.party_size,
                  0
                )}
              </strong>
            </div>
          </article>
        </section>

        <section className="reservations-toolbar">
          <div>
            <h2>Reservation Management</h2>
            <p>Manage guest bookings and seating arrangements.</p>
          </div>

          <button
            className="add-reservation-btn"
            onClick={() => {
              setError("");
              setSuccess("");
              setForm({
                ...emptyForm,
                reservation_at: toLocalDateTimeValue(
                  new Date(Date.now() + 60 * 60 * 1000)
                ),
              });
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            New Reservation
          </button>
        </section>

        {error && <div className="reservation-alert error">{error}</div>}
        {success && (
          <div className="reservation-alert success">{success}</div>
        )}

        <section className="reservations-panel">
          <div className="reservations-controls">
            <div className="reservation-search">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search customer, phone, table or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value as FilterType)}
              aria-label="Filter reservations"
            >
              <option value="All">All Reservations</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="reservations-empty">
              <RefreshCw className="spinning" />
              <p>Loading reservations...</p>
            </div>
          ) : filteredReservations.length === 0 ? (
            <div className="reservations-empty">
              <CalendarDays size={36} />
              <h3>No reservations found</h3>
              <p>New guest bookings will appear here.</p>
            </div>
          ) : (
            <div className="reservations-table-wrap">
              <table className="reservations-table">
                <thead>
                  <tr>
                    <th>Guest</th>
                    <th>Date & Time</th>
                    <th>Guests</th>
                    <th>Table</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReservations.map((reservation) => (
                    <tr key={reservation.reservation_id}>
                      <td>
                        <div className="reservation-guest">
                          <strong>{reservation.customer_name}</strong>
                          <span>{reservation.phone}</span>
                          <small>{reservation.reservation_id}</small>
                        </div>
                      </td>

                      <td>{formatDateTime(reservation.reservation_at)}</td>

                      <td>
                        <span className="reservation-guests">
                          <Users size={15} />
                          {reservation.party_size}
                        </span>
                      </td>

                      <td>{reservation.table_name}</td>

                      <td>
                        <span
                          className={`reservation-status status-${reservation.status.toLowerCase()}`}
                        >
                          {reservation.status}
                        </span>
                      </td>

                      <td>
                        <select
                          className="reservation-status-select"
                          value={reservation.status}
                          disabled={
                            statusUpdating === reservation.reservation_id
                          }
                          onChange={(event) =>
                            void handleStatusChange(
                              reservation.reservation_id,
                              event.target.value as ReservationStatus
                            )
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="reservations-footer">
          CAFE HOUSE <span>•</span> STAFF MANAGEMENT
        </footer>
      </div>

      {showForm && (
        <div
          className="reservation-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setShowForm(false);
            }
          }}
        >
          <section
            className="reservation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-modal-title"
          >
            <div className="reservation-modal-header">
              <div>
                <span>CAFE HOUSE</span>
                <h2 id="reservation-modal-title">New Reservation</h2>
                <p>Enter the guest's booking details.</p>
              </div>

              <button
                type="button"
                className="reservation-modal-close"
                onClick={() => setShowForm(false)}
                disabled={submitting}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form
              className="reservation-form"
              onSubmit={handleCreateReservation}
            >
              <label>
                Customer Name *
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.customer_name}
                  onChange={(event) =>
                    setForm({ ...form, customer_name: event.target.value })
                  }
                  placeholder="Guest full name"
                />
              </label>

              <div className="reservation-form-grid">
                <label>
                  Phone Number *
                  <input
                    required
                    minLength={7}
                    maxLength={20}
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    placeholder="03XXXXXXXXX"
                  />
                </label>

                <label>
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    placeholder="Optional"
                  />
                </label>
              </div>

              <div className="reservation-form-grid">
                <label>
                  Number of Guests *
                  <input
                    type="number"
                    required
                    min="1"
                    max="30"
                    value={form.party_size}
                    onChange={(event) =>
                      setForm({ ...form, party_size: event.target.value })
                    }
                  />
                </label>

                <label>
                  Table Name *
                  <input
                    required
                    maxLength={50}
                    value={form.table_name}
                    onChange={(event) =>
                      setForm({ ...form, table_name: event.target.value })
                    }
                    placeholder="e.g. Table 1"
                  />
                </label>
              </div>

              <label>
                Reservation Date & Time *
                <input
                  type="datetime-local"
                  required
                  min={toLocalDateTimeValue(new Date())}
                  value={form.reservation_at}
                  onChange={(event) =>
                    setForm({ ...form, reservation_at: event.target.value })
                  }
                />
              </label>

              <div className="reservation-form-grid">
                <label>
                  Duration
                  <select
                    value={form.duration_minutes}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        duration_minutes: event.target.value,
                      })
                    }
                  >
                    <option value="60">1 Hour</option>
                    <option value="90">1.5 Hours</option>
                    <option value="120">2 Hours</option>
                    <option value="180">3 Hours</option>
                    <option value="240">4 Hours</option>
                  </select>
                </label>

                <label>
                  Special Request
                  <input
                    value={form.special_request}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        special_request: event.target.value,
                      })
                    }
                    placeholder="Optional"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="reservation-submit-btn"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create Reservation"}
                {!submitting && <CheckCircle2 size={18} />}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default StaffReservationsPage;
