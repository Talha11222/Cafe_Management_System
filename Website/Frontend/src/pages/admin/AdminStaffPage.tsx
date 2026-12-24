
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  LayoutDashboard,
  Coffee,
  Package,
  Users,
  Search,
  RefreshCw,
  Plus,
  CheckCircle2,
  UserCheck,
  UserX,
  LogOut,
  Menu,
  X,
  Eye,
  KeyRound,
  Power,
  Trash2,
  AlertCircle,
  Save,
  ShieldCheck,
  Mail,
  CalendarDays,
  AlertTriangle,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  adminStaffApi,
  type StaffMember,
  type StaffListResponse,
} from "../../services/adminStaffApi";

import "./AdminStaffPage.css";

type StaffForm = {
  full_name: string;
  email: string;
  password: string;
};

type ConfirmationAction = "delete" | "activate" | "deactivate";

const EMPTY_FORM: StaffForm = {
  full_name: "",
  email: "",
  password: "",
};

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "S"
  );
}

function AdminStaffPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [staff, setStaff] = useState<StaffMember[]>([]);

  const [statistics, setStatistics] = useState<StaffListResponse>({
    total_staff: 0,
    active_staff: 0,
    inactive_staff: 0,
    staff: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState<
    "All" | "Active" | "Inactive"
  >("All");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState<StaffForm>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [selectedStaff, setSelectedStaff] =
    useState<StaffMember | null>(null);

  const [showDetails, setShowDetails] = useState(false);

  const [resetTarget, setResetTarget] =
    useState<StaffMember | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [confirmation, setConfirmation] = useState<{
    member: StaffMember;
    action: ConfirmationAction;
  } | null>(null);

  // LOAD STAFF ACCOUNTS

  const loadStaff = useCallback(
    async (showRefresh = false, searchValue = search) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await adminStaffApi.getAll(searchValue);

        setStaff(response.staff || []);
        setStatistics(response);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load staff accounts."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search]
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadStaff();
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [loadStaff]);

  // CLIENT-SIDE STATUS FILTER

  const filteredStaff = staff.filter((member) => {
    if (statusFilter === "Active") return member.is_active;
    if (statusFilter === "Inactive") return !member.is_active;

    return true;
  });

  // CREATE STAFF ACCOUNT

  const openCreateForm = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setError("");
    setSuccess("");
    setShowCreateForm(true);
  };

  const closeCreateForm = () => {
    if (saving) return;

    setShowCreateForm(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const updateForm = (field: keyof StaffForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const validateCreateForm = () => {
    if (form.full_name.trim().length < 2) {
      return "Staff name must contain at least 2 characters.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      return "Please enter a valid email address.";
    }

    if (form.password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    return "";
  };

  const handleCreateStaff = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const validationError = validateCreateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      await adminStaffApi.create({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      // Close form and reset input fields.
      setShowCreateForm(false);
      setForm(EMPTY_FORM);
      setFormError("");

      // Clear search and status filters.
      setSearch("");
      setStatusFilter("All");

      // Fetch the complete updated staff directory.
      await loadStaff(true, "");

      setSuccess("Staff account created successfully.");
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create staff account."
      );
    } finally {
      setSaving(false);
    }
  };

  // VIEW STAFF DETAILS

  const openStaffDetails = async (member: StaffMember) => {
    setShowDetails(true);
    setSelectedStaff(member);
    setDetailsLoading(true);
    setError("");

    try {
      const response = await adminStaffApi.getById(member.user_id);
      setSelectedStaff(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load staff details."
      );

      setShowDetails(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeStaffDetails = () => {
    if (detailsLoading) return;

    setShowDetails(false);
    setSelectedStaff(null);
  };

  // RESET STAFF PASSWORD

  const openPasswordReset = (member: StaffMember) => {
    setResetTarget(member);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setError("");
    setSuccess("");
  };

  const closePasswordReset = () => {
    if (saving) return;

    setResetTarget(null);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const handlePasswordReset = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!resetTarget) return;

    if (newPassword.length < 8) {
      setPasswordError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("The passwords do not match.");
      return;
    }

    setSaving(true);
    setPasswordError("");
    setError("");
    setSuccess("");

    try {
      await adminStaffApi.resetPassword(
        resetTarget.user_id,
        newPassword
      );

      setSuccess(
        `Password reset successfully for ${resetTarget.full_name}.`
      );

      setResetTarget(null);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Unable to reset staff password."
      );
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE, DEACTIVATE OR DELETE

  const openConfirmation = (
    member: StaffMember,
    action: ConfirmationAction
  ) => {
    setError("");
    setSuccess("");
    setConfirmation({ member, action });
  };

  const closeConfirmation = () => {
    if (actionLoading) return;

    setConfirmation(null);
  };

  const handleConfirmAction = async () => {
    if (!confirmation || actionLoading) return;

    const { member, action } = confirmation;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      if (action === "delete") {
        await adminStaffApi.delete(member.user_id);

        setSuccess(
          `${member.full_name}'s staff account has been deleted.`
        );
      } else {
        const isActive = action === "activate";

        await adminStaffApi.updateStatus(
          member.user_id,
          isActive
        );

        setSuccess(
          isActive
            ? `${member.full_name}'s account has been activated.`
            : `${member.full_name}'s account has been deactivated.`
        );
      }

      setConfirmation(null);

      if (selectedStaff?.user_id === member.user_id) {
        setShowDetails(false);
        setSelectedStaff(null);
      }

      await loadStaff(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete this action."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // LOGOUT

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const confirmationTitle =
    confirmation?.action === "delete"
      ? "Delete staff account?"
      : confirmation?.action === "deactivate"
        ? "Deactivate staff account?"
        : "Activate staff account?";

  const confirmationDescription =
    confirmation?.action === "delete"
      ? "This will permanently remove this staff account. Historical orders and other records are not deleted."
      : confirmation?.action === "deactivate"
        ? "This staff member will no longer be able to log in. You can reactivate the account later."
        : "This staff member will be able to log in and access the Staff Dashboard again.";

  return (
    <div className="admin-staff-page">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-staff-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`admin-staff-sidebar ${
          sidebarOpen ? "admin-staff-sidebar-open" : ""
        }`}
      >
        <div className="admin-staff-brand">
          <div className="admin-staff-brand-icon">
            <Coffee size={24} />
          </div>

          <div>
            <h2>Cafe House</h2>
            <span>ADMINISTRATION</span>
          </div>

          <button
            type="button"
            className="admin-staff-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-staff-nav-label">WORKSPACE</div>

        <nav className="admin-staff-navigation">
          <Link
            to="/admin/dashboard"
            className="admin-staff-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/menu"
            className="admin-staff-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <Coffee size={19} />
            <span>Menu Management</span>
          </Link>

          <Link
            to="/admin/inventory"
            className="admin-staff-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <Package size={19} />
            <span>Inventory Management</span>
          </Link>

          <Link
            to="/admin/staff"
            className="admin-staff-nav-link active"
            onClick={() => setSidebarOpen(false)}
          >
            <Users size={19} />
            <span>Staff Accounts</span>
          </Link>
        </nav>

        <div className="admin-staff-sidebar-bottom">
          <div className="admin-staff-account">
            <div className="admin-staff-avatar">
              {user?.full_name?.charAt(0).toUpperCase() || "A"}
            </div>

            <div className="admin-staff-account-info">
              <strong>{user?.full_name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-staff-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}

      <main className="admin-staff-main">
        <header className="admin-staff-header">
          <div className="admin-staff-header-left">
            <button
              type="button"
              className="admin-staff-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="admin-staff-breadcrumb">
                ADMINISTRATION / STAFF
              </div>

              <h1>Staff Accounts</h1>

              <p>Create accounts and manage your café team.</p>
            </div>
          </div>

          <button
            type="button"
            className="admin-staff-refresh"
            onClick={() => void loadStaff(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-staff-spin" : ""}
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </header>

        {/* WELCOME */}

        <section className="admin-staff-welcome">
          <div>
            <span className="admin-staff-eyebrow">
              CAFE HOUSE TEAM
            </span>

            <h2>Build and manage your team.</h2>

            <p>
              Create staff accounts, control account access,
              review staff details and maintain secure login
              credentials for your café team.
            </p>
          </div>

          <div className="admin-staff-welcome-icon">
            <Users size={47} strokeWidth={1.2} />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="admin-staff-stats">
          <article className="admin-staff-stat-card">
            <div className="admin-staff-stat-icon">
              <Users size={21} />
            </div>

            <div>
              <span>Total Staff</span>
              <strong>
                {loading ? "—" : statistics.total_staff}
              </strong>
              <small>Registered staff accounts</small>
            </div>
          </article>

          <article className="admin-staff-stat-card">
            <div className="admin-staff-stat-icon active-stat">
              <UserCheck size={21} />
            </div>

            <div>
              <span>Active Staff</span>
              <strong>
                {loading ? "—" : statistics.active_staff}
              </strong>
              <small>Can access the staff system</small>
            </div>
          </article>

          <article className="admin-staff-stat-card">
            <div className="admin-staff-stat-icon inactive-stat">
              <UserX size={21} />
            </div>

            <div>
              <span>Inactive Staff</span>
              <strong>
                {loading ? "—" : statistics.inactive_staff}
              </strong>
              <small>Login access disabled</small>
            </div>
          </article>
        </section>

        {/* STAFF MANAGEMENT */}

        <section className="admin-staff-section">
          <div className="admin-staff-section-heading">
            <div>
              <span className="admin-staff-eyebrow">
                TEAM DIRECTORY
              </span>

              <h2>Manage Staff Members</h2>

              <p>
                View, create and manage staff account access.
              </p>
            </div>

            <button
              type="button"
              className="admin-staff-add-button"
              onClick={openCreateForm}
            >
              <Plus size={18} />
              Add Staff Member
            </button>
          </div>

          {/* ALERTS */}

          {success && (
            <div className="admin-staff-success" role="status">
              <CheckCircle2 size={18} />
              <span>{success}</span>

              <button
                type="button"
                onClick={() => setSuccess("")}
                aria-label="Dismiss success message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {error && (
            <div className="admin-staff-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>

              <button
                type="button"
                onClick={() => void loadStaff()}
              >
                Try again
              </button>
            </div>
          )}

          {/* SEARCH AND FILTERS */}

          <div className="admin-staff-filters">
            <div className="admin-staff-search">
              <Search size={18} />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search staff by name or email..."
              />
            </div>

            <div className="admin-staff-filter-control">
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "All" | "Active" | "Inactive"
                  )
                }
                aria-label="Filter staff by status"
              >
                <option value="All">All Staff</option>
                <option value="Active">Active Staff</option>
                <option value="Inactive">Inactive Staff</option>
              </select>
            </div>
          </div>

          {/* STAFF TABLE */}

          {loading ? (
            <div className="admin-staff-loading">
              <div className="admin-staff-loader" />
              <p>Loading staff accounts...</p>
            </div>
          ) : (
            <div className="admin-staff-table-wrapper">
              <table className="admin-staff-table">
                <thead>
                  <tr>
                    <th>STAFF MEMBER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>JOINED DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStaff.map((member) => (
                    <tr key={member.user_id}>
                      <td>
                        <div className="admin-staff-member-cell">
                          <div className="admin-staff-member-avatar">
                            {getInitials(member.full_name)}
                          </div>

                          <div className="admin-staff-member-info">
                            <strong>{member.full_name}</strong>
                            <span>{member.user_id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="admin-staff-email">
                          {member.email}
                        </span>
                      </td>

                      <td>
                        <span className="admin-staff-date">
                          {formatDate(member.created_at)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-staff-status ${
                            member.is_active
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          <span />
                          {member.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-staff-actions">
                          <button
                            type="button"
                            className="admin-staff-action-button view"
                            onClick={() => void openStaffDetails(member)}
                            title="View staff details"
                            aria-label={`View ${member.full_name}`}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-staff-action-button password"
                            onClick={() => openPasswordReset(member)}
                            title="Reset password"
                            aria-label={`Reset password for ${member.full_name}`}
                          >
                            <KeyRound size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-staff-action-button toggle"
                            onClick={() =>
                              openConfirmation(
                                member,
                                member.is_active
                                  ? "deactivate"
                                  : "activate"
                              )
                            }
                            title={
                              member.is_active
                                ? "Deactivate account"
                                : "Activate account"
                            }
                            aria-label={
                              member.is_active
                                ? `Deactivate ${member.full_name}`
                                : `Activate ${member.full_name}`
                            }
                          >
                            <Power size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-staff-action-button delete"
                            onClick={() =>
                              openConfirmation(member, "delete")
                            }
                            title="Delete staff account"
                            aria-label={`Delete ${member.full_name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStaff.length === 0 && (
                <div className="admin-staff-empty">
                  <Users size={34} />
                  <h3>No staff members found</h3>
                  <p>
                    Try another search or status filter, or create a
                    new staff account.
                  </p>
                </div>
              )}
            </div>
          )}

          {!loading && (
            <div className="admin-staff-table-footer">
              Showing {filteredStaff.length} of {staff.length} matching
              staff accounts
            </div>
          )}
        </section>
      </main>

      {/* CREATE STAFF MODAL */}

      {showCreateForm && (
        <div
          className="admin-staff-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCreateForm();
            }
          }}
        >
          <section
            className="admin-staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-staff-title"
          >
            <div className="admin-staff-modal-heading">
              <div>
                <span className="admin-staff-eyebrow">
                  TEAM MANAGEMENT
                </span>

                <h2 id="create-staff-title">Create Staff Account</h2>

                <p>Add a new team member to Cafe House.</p>
              </div>

              <button
                type="button"
                className="admin-staff-modal-close"
                onClick={closeCreateForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            {formError && (
              <div className="admin-staff-form-error" role="alert">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateStaff}>
              <div className="admin-staff-form-grid">
                <label className="admin-staff-form-field full-width">
                  <span>Full Name *</span>

                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(event) =>
                      updateForm("full_name", event.target.value)
                    }
                    placeholder="Enter staff member's full name"
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </label>

                <label className="admin-staff-form-field full-width">
                  <span>Email Address *</span>

                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
                    placeholder="staff@example.com"
                    maxLength={254}
                    autoComplete="email"
                    required
                  />
                </label>

                <label className="admin-staff-form-field full-width">
                  <span>Temporary Password *</span>

                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) =>
                      updateForm("password", event.target.value)
                    }
                    placeholder="Create a password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                  />

                  <small>
                    Minimum 8 characters. The staff member can use
                    this password to log in.
                  </small>
                </label>
              </div>

              <div className="admin-staff-role-note">
                <ShieldCheck size={18} />

                <span>
                  This account will be created with the{" "}
                  <strong>Staff</strong> role. It will not have
                  Administrator permissions.
                </span>
              </div>

              <div className="admin-staff-form-actions">
                <button
                  type="button"
                  className="admin-staff-cancel-button"
                  onClick={closeCreateForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-staff-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="admin-staff-spin"
                      />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Create Staff Account
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* STAFF DETAILS MODAL */}

      {showDetails && (
        <div
          className="admin-staff-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeStaffDetails();
            }
          }}
        >
          <section
            className="admin-staff-modal admin-staff-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-details-title"
          >
            <div className="admin-staff-modal-heading">
              <div>
                <span className="admin-staff-eyebrow">
                  STAFF DIRECTORY
                </span>

                <h2 id="staff-details-title">Staff Details</h2>

                <p>Account information and access status.</p>
              </div>

              <button
                type="button"
                className="admin-staff-modal-close"
                onClick={closeStaffDetails}
                disabled={detailsLoading}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="admin-staff-loading">
                <div className="admin-staff-loader" />
                <p>Loading staff details...</p>
              </div>
            ) : selectedStaff ? (
              <>
                <div className="admin-staff-detail-profile">
                  <div className="admin-staff-detail-avatar">
                    {getInitials(selectedStaff.full_name)}
                  </div>

                  <div>
                    <h3>{selectedStaff.full_name}</h3>
                    <span>Staff Member</span>
                  </div>

                  <span
                    className={`admin-staff-status ${
                      selectedStaff.is_active
                        ? "status-active"
                        : "status-inactive"
                    }`}
                  >
                    <span />
                    {selectedStaff.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="admin-staff-detail-list">
                  <div>
                    <Mail size={18} />
                    <span>Email Address</span>
                    <strong>{selectedStaff.email}</strong>
                  </div>

                  <div>
                    <ShieldCheck size={18} />
                    <span>Account Role</span>
                    <strong>{selectedStaff.role}</strong>
                  </div>

                  <div>
                    <Users size={18} />
                    <span>Staff ID</span>
                    <strong>{selectedStaff.user_id}</strong>
                  </div>

                  <div>
                    <CalendarDays size={18} />
                    <span>Created Date</span>
                    <strong>
                      {formatDate(selectedStaff.created_at)}
                    </strong>
                  </div>

                  <div>
                    <RefreshCw size={18} />
                    <span>Last Updated</span>
                    <strong>
                      {formatDate(selectedStaff.updated_at)}
                    </strong>
                  </div>
                </div>

                <div className="admin-staff-form-actions">
                  <button
                    type="button"
                    className="admin-staff-cancel-button"
                    onClick={closeStaffDetails}
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    className="admin-staff-save-button"
                    onClick={() => {
                      const member = selectedStaff;
                      closeStaffDetails();
                      openPasswordReset(member);
                    }}
                  >
                    <KeyRound size={16} />
                    Reset Password
                  </button>
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}

      {/* RESET PASSWORD MODAL */}

      {resetTarget && (
        <div
          className="admin-staff-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closePasswordReset();
            }
          }}
        >
          <section
            className="admin-staff-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-password-title"
          >
            <div className="admin-staff-modal-heading">
              <div>
                <span className="admin-staff-eyebrow">
                  ACCOUNT SECURITY
                </span>

                <h2 id="reset-password-title">Reset Password</h2>

                <p>
                  Set a new password for {resetTarget.full_name}.
                </p>
              </div>

              <button
                type="button"
                className="admin-staff-modal-close"
                onClick={closePasswordReset}
                disabled={saving}
                aria-label="Close password reset"
              >
                <X size={21} />
              </button>
            </div>

            {passwordError && (
              <div className="admin-staff-form-error" role="alert">
                <AlertCircle size={17} />
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordReset}>
              <div className="admin-staff-form-grid">
                <label className="admin-staff-form-field full-width">
                  <span>New Password *</span>

                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    placeholder="Enter new password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="admin-staff-form-field full-width">
                  <span>Confirm New Password *</span>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Re-enter new password"
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                  />
                </label>
              </div>

              <div className="admin-staff-role-note">
                <ShieldCheck size={18} />

                <span>
                  The new password will be securely hashed by the
                  backend before it is saved.
                </span>
              </div>

              <div className="admin-staff-form-actions">
                <button
                  type="button"
                  className="admin-staff-cancel-button"
                  onClick={closePasswordReset}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-staff-save-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="admin-staff-spin"
                      />
                      Updating...
                    </>
                  ) : (
                    <>
                      <KeyRound size={16} />
                      Reset Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* ACTIVATE / DEACTIVATE / DELETE CONFIRMATION */}

      {confirmation && (
        <div
          className="admin-staff-confirm-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeConfirmation();
            }
          }}
        >
          <section
            className="admin-staff-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="staff-confirm-title"
            aria-describedby="staff-confirm-description"
          >
            <button
              type="button"
              className="admin-staff-confirm-close"
              onClick={closeConfirmation}
              disabled={actionLoading}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <div
              className={`admin-staff-confirm-icon ${
                confirmation.action === "delete"
                  ? "danger"
                  : confirmation.action === "deactivate"
                    ? "warning"
                    : "success"
              }`}
            >
              {confirmation.action === "delete" ? (
                <Trash2 size={25} />
              ) : confirmation.action === "deactivate" ? (
                <AlertTriangle size={25} />
              ) : (
                <Power size={25} />
              )}
            </div>

            <span className="admin-staff-confirm-eyebrow">
              CAFE HOUSE / STAFF MANAGEMENT
            </span>

            <h2 id="staff-confirm-title">
              {confirmationTitle}
            </h2>

            <p
              className="admin-staff-confirm-description"
              id="staff-confirm-description"
            >
              {confirmationDescription}
            </p>

            <div className="admin-staff-confirm-member">
              <div className="admin-staff-confirm-avatar">
                {getInitials(confirmation.member.full_name)}
              </div>

              <div>
                <strong>{confirmation.member.full_name}</strong>
                <span>{confirmation.member.email}</span>
              </div>
            </div>

            <div className="admin-staff-confirm-actions">
              <button
                type="button"
                className="admin-staff-confirm-cancel"
                onClick={closeConfirmation}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`admin-staff-confirm-submit ${
                  confirmation.action === "delete"
                    ? "delete"
                    : confirmation.action === "deactivate"
                      ? "deactivate"
                      : "activate"
                }`}
                onClick={() => void handleConfirmAction()}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="admin-staff-spin"
                    />
                    Processing...
                  </>
                ) : confirmation.action === "delete" ? (
                  <>
                    <Trash2 size={16} />
                    Delete Account
                  </>
                ) : confirmation.action === "deactivate" ? (
                  <>
                    <Power size={16} />
                    Deactivate
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Activate
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminStaffPage;
