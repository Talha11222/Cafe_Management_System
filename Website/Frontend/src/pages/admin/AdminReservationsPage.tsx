
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Users,
  Clock,
  Search,
  Plus,
  RefreshCw,
  Eye,
  Trash2,
  X,
  Phone,
  Mail,
  Utensils,
  CheckCircle2,
  AlertCircle,
  CalendarCheck,
  Filter,
} from "lucide-react";

import {
  createAdminReservation,
  deleteAdminReservation,
  getAdminReservationDetails,
  getAdminReservations,
  updateAdminReservationStatus,
  type AdminReservation,
  type ReservationPayload,
  type ReservationStatus,
  type AdminReservationsResponse,
} from "../../services/adminReservationApi";

import "./AdminReservationsPage.css";

const STATUSES: ReservationStatus[] = [
  "Pending",
  "Confirmed",
  "Seated",
  "Completed",
  "Cancelled",
];

const EMPTY_STATS: AdminReservationsResponse = {
  status: "success",
  total_reservations: 0,
  all_reservations: 0,
  pending_reservations: 0,
  confirmed_reservations: 0,
  seated_reservations: 0,
  completed_reservations: 0,
  cancelled_reservations: 0,
  reservations: [],
};

function getLocalDateTime() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleTimeString("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(value: string) {
  return `${formatDate(value)} at ${formatTime(value)}`;
}

function getStatusClass(status: ReservationStatus) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

interface ReservationForm {
  customer_name: string;
  phone: string;
  email: string;
  party_size: string;
  reservation_at: string;
  table_name: string;
  special_request: string;
  duration_minutes: string;
}

const INITIAL_FORM: ReservationForm = {
  customer_name: "",
  phone: "",
  email: "",
  party_size: "2",
  reservation_at: getLocalDateTime(),
  table_name: "",
  special_request: "",
  duration_minutes: "90",
};

export default function AdminReservationsPage() {
  const [data, setData] = useState<AdminReservationsResponse>(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    ReservationStatus | ""
  >("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<ReservationForm>({
    ...INITIAL_FORM,
    reservation_at: getLocalDateTime(),
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [selectedReservation, setSelectedReservation] =
    useState<AdminReservation | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const loadReservations = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const result = await getAdminReservations({
          search,
          date: dateFilter,
          status: statusFilter,
        });

        setData(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load reservations."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, dateFilter, statusFilter]
  );

  useEffect(() => {
    void loadReservations();
  }, [loadReservations]);

  const updateForm = (
    field: keyof ReservationForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCreateReservation = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFormError("");

    const partySize = Number(form.party_size);
    const duration = Number(form.duration_minutes);

    if (partySize < 1 || partySize > 30) {
      setFormError("Party size must be between 1 and 30.");
      return;
    }

    if (duration < 30 || duration > 240) {
      setFormError("Duration must be between 30 and 240 minutes.");
      return;
    }

    const selectedDate = new Date(form.reservation_at);

    if (Number.isNaN(selectedDate.getTime())) {
      setFormError("Please select a valid reservation date and time.");
      return;
    }

    const payload: ReservationPayload = {
      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      party_size: partySize,
      reservation_at: selectedDate.toISOString(),
      table_name: form.table_name.trim(),
      special_request: form.special_request.trim() || null,
      duration_minutes: duration,
    };

    setSaving(true);

    try {
      await createAdminReservation(payload);

      setShowAddModal(false);
      setForm({
        ...INITIAL_FORM,
        reservation_at: getLocalDateTime(),
      });

      await loadReservations(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not create reservation."
      );
    } finally {
      setSaving(false);
    }
  };

  const openReservationDetails = async (reservationId: string) => {
    setDetailsLoading(true);
    setSelectedReservation(null);

    try {
      const reservation =
        await getAdminReservationDetails(reservationId);

      setSelectedReservation(reservation);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load reservation details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = async (
    reservationId: string,
    newStatus: ReservationStatus
  ) => {
    const reservation = data.reservations.find(
      (item) => item.reservation_id === reservationId
    );

    if (!reservation || reservation.status === newStatus) return;

    setUpdatingId(reservationId);
    setError("");

    try {
      const updated = await updateAdminReservationStatus(
        reservationId,
        newStatus
      );

      setData((previous) => ({
        ...previous,
        reservations: previous.reservations.map((item) =>
          item.reservation_id === reservationId ? updated : item
        ),
      }));

      if (
        selectedReservation?.reservation_id === reservationId
      ) {
        setSelectedReservation(updated);
      }

      await loadReservations(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update reservation status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const handleDeleteReservation = async (
    reservation: AdminReservation
  ) => {
    const confirmed = window.confirm(
      `Delete reservation ${reservation.reservation_id} for ${reservation.customer_name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(reservation.reservation_id);
    setError("");

    try {
      await deleteAdminReservation(reservation.reservation_id);

      if (
        selectedReservation?.reservation_id ===
        reservation.reservation_id
      ) {
        setSelectedReservation(null);
      }

      await loadReservations(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete reservation."
      );
    } finally {
      setDeletingId("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setDateFilter("");
    setStatusFilter("");
  };

  const hasFilters = Boolean(search || dateFilter || statusFilter);

  return (
    <div className="admin-reservations-page">
      <div className="reservations-heading">
        <div>
          <span className="reservations-eyebrow">
            CAFE HOUSE / ADMINISTRATION
          </span>
          <h1>Reservations Management</h1>
          <p>
            Manage customer bookings, tables, and reservation schedules.
          </p>
        </div>

        <div className="reservations-heading-actions">
          <button
            className="reservations-refresh-btn"
            onClick={() => void loadReservations(true)}
            disabled={refreshing || loading}
            type="button"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spinning" : ""}
            />
            Refresh
          </button>

          <button
            className="reservations-primary-btn"
            onClick={() => {
              setForm({
                ...INITIAL_FORM,
                reservation_at: getLocalDateTime(),
              });
              setFormError("");
              setShowAddModal(true);
            }}
            type="button"
          >
            <Plus size={18} />
            Add Reservation
          </button>
        </div>
      </div>

      {error && (
        <div className="reservations-error-banner">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")} type="button">
            <X size={16} />
          </button>
        </div>
      )}

      <section className="reservation-stats-grid">
        <div className="reservation-stat-card">
          <div className="reservation-stat-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Total Reservations</span>
            <strong>{data.all_reservations}</strong>
            <small>All recorded bookings</small>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon pending-icon">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{data.pending_reservations}</strong>
            <small>Awaiting confirmation</small>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon confirmed-icon">
            <CalendarCheck size={21} />
          </div>
          <div>
            <span>Confirmed</span>
            <strong>{data.confirmed_reservations}</strong>
            <small>Bookings confirmed</small>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon seated-icon">
            <Users size={21} />
          </div>
          <div>
            <span>Seated</span>
            <strong>{data.seated_reservations}</strong>
            <small>Customers seated</small>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon completed-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{data.completed_reservations}</strong>
            <small>Completed bookings</small>
          </div>
        </div>

        <div className="reservation-stat-card">
          <div className="reservation-stat-icon cancelled-icon">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Cancelled</span>
            <strong>{data.cancelled_reservations}</strong>
            <small>Cancelled bookings</small>
          </div>
        </div>
      </section>

      <section className="reservations-content-panel">
        <div className="reservations-panel-heading">
          <div>
            <h2>All Reservations</h2>
            <p>
              {data.total_reservations} matching reservation
              {data.total_reservations === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <div className="reservations-filters">
          <div className="reservations-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search customer, phone, ID or table..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="reservations-filter-control">
            <CalendarDays size={17} />
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter by reservation date"
            />
          </div>

          <div className="reservations-filter-control">
            <Filter size={17} />
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as ReservationStatus | ""
                )
              }
              aria-label="Filter by reservation status"
            >
              <option value="">All statuses</option>
              {STATUSES.map((status) => (
                <option value={status} key={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              className="reservations-clear-btn"
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="reservations-table-wrap">
          <table className="reservations-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Reservation</th>
                <th>Table</th>
                <th>Guests</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="reservations-table-message">
                    <RefreshCw size={22} className="spinning" />
                    Loading reservations...
                  </td>
                </tr>
              ) : data.reservations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="reservations-table-message">
                    <CalendarDays size={30} />
                    <strong>No reservations found</strong>
                    <span>
                      {hasFilters
                        ? "Try changing or clearing your filters."
                        : "New reservations will appear here."}
                    </span>
                  </td>
                </tr>
              ) : (
                data.reservations.map((reservation) => (
                  <tr key={reservation.reservation_id}>
                    <td>
                      <div className="reservation-customer-cell">
                        <div className="reservation-avatar">
                          {reservation.customer_name
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <strong>{reservation.customer_name}</strong>
                          <span>{reservation.phone}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="reservation-date-cell">
                        <strong>
                          {formatDate(reservation.reservation_at)}
                        </strong>
                        <span>
                          {formatTime(reservation.reservation_at)}
                        </span>
                        <small>{reservation.reservation_id}</small>
                      </div>
                    </td>

                    <td>
                      <span className="reservation-table-name">
                        {reservation.table_name}
                      </span>
                    </td>

                    <td>
                      <span className="reservation-guests">
                        <Users size={15} />
                        {reservation.party_size}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`reservation-status-select ${getStatusClass(
                          reservation.status
                        )}`}
                        value={reservation.status}
                        disabled={
                          updatingId === reservation.reservation_id
                        }
                        onChange={(event) =>
                          void handleStatusChange(
                            reservation.reservation_id,
                            event.target.value as ReservationStatus
                          )
                        }
                        aria-label={`Status for ${reservation.customer_name}`}
                      >
                        {STATUSES.map((status) => (
                          <option value={status} key={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      {updatingId === reservation.reservation_id && (
                        <small className="reservation-updating">
                          Updating...
                        </small>
                      )}
                    </td>

                    <td>
                      <div className="reservation-row-actions">
                        <button
                          className="reservation-icon-btn"
                          type="button"
                          title="View details"
                          onClick={() =>
                            void openReservationDetails(
                              reservation.reservation_id
                            )
                          }
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="reservation-icon-btn delete-action"
                          type="button"
                          title="Delete reservation"
                          disabled={
                            deletingId === reservation.reservation_id
                          }
                          onClick={() =>
                            void handleDeleteReservation(reservation)
                          }
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showAddModal && (
        <div
          className="reservation-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowAddModal(false);
            }
          }}
        >
          <div
            className="reservation-modal add-reservation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-reservation-title"
          >
            <div className="reservation-modal-header">
              <div>
                <span>NEW BOOKING</span>
                <h2 id="add-reservation-title">Add Reservation</h2>
                <p>Enter the customer's reservation information.</p>
              </div>
              <button
                className="reservation-modal-close"
                type="button"
                onClick={() => setShowAddModal(false)}
                disabled={saving}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <form
              className="reservation-form"
              onSubmit={handleCreateReservation}
            >
              <div className="reservation-form-grid">
                <label>
                  Customer Name *
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.customer_name}
                    onChange={(event) =>
                      updateForm("customer_name", event.target.value)
                    }
                    placeholder="Enter customer name"
                  />
                </label>

                <label>
                  Phone Number *
                  <input
                    required
                    minLength={7}
                    maxLength={20}
                    value={form.phone}
                    onChange={(event) =>
                      updateForm("phone", event.target.value)
                    }
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
                    placeholder="customer@example.com"
                  />
                </label>

                <label>
                  Number of Guests *
                  <input
                    type="number"
                    required
                    min={1}
                    max={30}
                    value={form.party_size}
                    onChange={(event) =>
                      updateForm("party_size", event.target.value)
                    }
                  />
                </label>

                <label>
                  Reservation Date & Time *
                  <input
                    type="datetime-local"
                    required
                    value={form.reservation_at}
                    onChange={(event) =>
                      updateForm("reservation_at", event.target.value)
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
                      updateForm("table_name", event.target.value)
                    }
                    placeholder="e.g. Table 1"
                  />
                </label>

                <label>
                  Reservation Duration *
                  <select
                    required
                    value={form.duration_minutes}
                    onChange={(event) =>
                      updateForm("duration_minutes", event.target.value)
                    }
                  >
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="90">1 hour 30 minutes</option>
                    <option value="120">2 hours</option>
                    <option value="180">3 hours</option>
                    <option value="240">4 hours</option>
                  </select>
                </label>

                <label className="reservation-full-width">
                  Special Request
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={form.special_request}
                    onChange={(event) =>
                      updateForm("special_request", event.target.value)
                    }
                    placeholder="Any special customer requirements..."
                  />
                </label>
              </div>

              {formError && (
                <div className="reservation-form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="reservation-form-note">
                <AlertCircle size={16} />
                The system checks table availability before creating the
                reservation.
              </div>

              <div className="reservation-modal-footer">
                <button
                  className="reservations-secondary-btn"
                  type="button"
                  disabled={saving}
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="reservations-primary-btn"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Creating..." : "Create Reservation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(selectedReservation || detailsLoading) && (
        <div
          className="reservation-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedReservation(null);
            }
          }}
        >
          <div
            className="reservation-modal reservation-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-details-title"
          >
            <div className="reservation-modal-header">
              <div>
                <span>RESERVATION INFORMATION</span>
                <h2 id="reservation-details-title">
                  Reservation Details
                </h2>
              </div>

              <button
                className="reservation-modal-close"
                type="button"
                onClick={() => setSelectedReservation(null)}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="reservation-details-loading">
                <RefreshCw size={24} className="spinning" />
                Loading reservation details...
              </div>
            ) : selectedReservation ? (
              <div className="reservation-details-body">
                <div className="reservation-details-top">
                  <div className="reservation-avatar large-avatar">
                    {selectedReservation.customer_name
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3>{selectedReservation.customer_name}</h3>
                    <span>{selectedReservation.reservation_id}</span>
                  </div>
                  <span
                    className={`reservation-status-badge ${getStatusClass(
                      selectedReservation.status
                    )}`}
                  >
                    {selectedReservation.status}
                  </span>
                </div>

                <div className="reservation-details-grid">
                  <div>
                    <Phone size={17} />
                    <span>Phone</span>
                    <strong>{selectedReservation.phone}</strong>
                  </div>

                  <div>
                    <Mail size={17} />
                    <span>Email</span>
                    <strong>
                      {selectedReservation.email || "Not provided"}
                    </strong>
                  </div>

                  <div>
                    <CalendarDays size={17} />
                    <span>Date</span>
                    <strong>
                      {formatDate(selectedReservation.reservation_at)}
                    </strong>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>Time</span>
                    <strong>
                      {formatTime(selectedReservation.reservation_at)}
                    </strong>
                  </div>

                  <div>
                    <Users size={17} />
                    <span>Guests</span>
                    <strong>{selectedReservation.party_size}</strong>
                  </div>

                  <div>
                    <Utensils size={17} />
                    <span>Table</span>
                    <strong>{selectedReservation.table_name}</strong>
                  </div>

                  <div>
                    <Clock size={17} />
                    <span>Duration</span>
                    <strong>
                      {selectedReservation.duration_minutes ?? 90} minutes
                    </strong>
                  </div>
                </div>

                <div className="reservation-special-request">
                  <span>Special Request</span>
                  <p>
                    {selectedReservation.special_request ||
                      "No special requests provided."}
                  </p>
                </div>

                {selectedReservation.created_at && (
                  <p className="reservation-created-date">
                    Created:{" "}
                    {formatDateTime(selectedReservation.created_at)}
                  </p>
                )}

                <div className="reservation-modal-footer">
                  <button
                    className="reservations-secondary-btn"
                    type="button"
                    onClick={() => setSelectedReservation(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
