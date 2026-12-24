
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Coffee,
  Package,
  Users,
  CalendarDays,
  Armchair,
  ChartNoAxesCombined,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertTriangle,
  Filter,
  ChevronDown,
  LogOut,
  Menu,
  Save,
  CircleCheck,
  CirclePause,
  CircleDot,
  Hash,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getAdminTables,
  createAdminTable,
  updateAdminTable,
  updateAdminTableStatus,
  deleteAdminTable,
  type AdminTable,
  type TableStatus,
} from "../../services/adminTablesApi";

import "./AdminTablesPage.css";

type TableForm = {
  table_name: string;
};

type ConfirmAction =
  | { type: "delete"; table: AdminTable }
  | null;

const emptyForm: TableForm = {
  table_name: "",
};

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Menu Management", icon: Coffee, path: "/admin/menu" },
  { label: "Inventory Management", icon: Package, path: "/admin/inventory" },
  { label: "Staff Accounts", icon: Users, path: "/admin/staff" },
  { label: "Reservations", icon: CalendarDays, path: "/admin/reservations" },
  { label: "Table Management", icon: Armchair, path: "/admin/tables" },
  { label: "Financial Reports", icon: ChartNoAxesCombined, path: "/admin/reports" },
];

const tableStatuses: TableStatus[] = [
  "Available",
  "Occupied",
  "Reserved",
];

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getStatusIcon(status: TableStatus) {
  switch (status) {
    case "Available":
      return CircleCheck;
    case "Occupied":
      return CircleDot;
    case "Reserved":
      return CirclePause;
  }
}

export default function AdminTablesPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [tables, setTables] = useState<AdminTable[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TableStatus>("All");

  const [showTableModal, setShowTableModal] = useState(false);
  const [editingTable, setEditingTable] = useState<AdminTable | null>(null);

  const [form, setForm] = useState<TableForm>(emptyForm);
  const [formError, setFormError] = useState("");

  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ==================================
  // LOAD TABLES
  // ==================================

  const loadTables = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminTables();
      setTables(response.tables || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTables();
  }, [loadTables]);

  // ==================================
  // SEARCH AND FILTER
  // ==================================

  const filteredTables = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tables.filter((table) => {
      const matchesSearch =
        !normalizedSearch ||
        table.table_name.toLowerCase().includes(normalizedSearch) ||
        table.table_id.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        table.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tables, search, statusFilter]);

  // ==================================
  // STATISTICS
  // ==================================

  const totalTables = tables.length;

  const availableTables = tables.filter(
    (table) => table.status === "Available"
  ).length;

  const occupiedTables = tables.filter(
    (table) => table.status === "Occupied"
  ).length;

  const reservedTables = tables.filter(
    (table) => table.status === "Reserved"
  ).length;

  // ==================================
  // ADD TABLE
  // ==================================

  function openAddModal() {
    setEditingTable(null);
    setForm(emptyForm);
    setError("");
    setFormError("");
    setSuccess("");
    setShowTableModal(true);
  }

  // ==================================
  // EDIT TABLE
  // ==================================

  function openEditModal(table: AdminTable) {
    setEditingTable(table);

    setForm({
      table_name: table.table_name,
    });

    setError("");
    setFormError("");
    setSuccess("");
    setShowTableModal(true);
  }

  function closeTableModal() {
    if (saving) return;

    setShowTableModal(false);
    setEditingTable(null);
    setForm(emptyForm);
    setFormError("");
  }

  // ==================================
  // FORM INPUT
  // ==================================

  function updateForm(value: string) {
    setForm({
      table_name: value,
    });

    if (formError) {
      setFormError("");
    }
  }

  // ==================================
  // SAVE TABLE
  // CREATE / UPDATE
  // ==================================

  async function handleSaveTable(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const tableName = form.table_name.trim();

    if (!tableName) {
      setFormError("Please enter a table name.");
      return;
    }

    if (tableName.length > 50) {
      setFormError("Table name cannot exceed 50 characters.");
      return;
    }

    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      if (editingTable) {
        await updateAdminTable(
          editingTable.table_id,
          tableName
        );

        setSuccess("Table updated successfully.");
      } else {
        await createAdminTable(tableName);

        setSuccess("New table created successfully.");
      }

      setShowTableModal(false);
      setEditingTable(null);
      setForm(emptyForm);
      setFormError("");

      await loadTables();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // ==================================
  // CHANGE TABLE STATUS
  // ==================================

  async function handleStatusChange(
    table: AdminTable,
    newStatus: TableStatus
  ) {
    if (table.status === newStatus) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateAdminTableStatus(
        table.table_id,
        newStatus
      );

      setSuccess(
        `${table.table_name} status changed to ${newStatus}.`
      );

      await loadTables();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // ==================================
  // DELETE TABLE
  // ==================================

  async function handleDeleteTable() {
    if (!confirmAction || confirmAction.type !== "delete") {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await deleteAdminTable(
        confirmAction.table.table_id
      );

      setSuccess(
        `${confirmAction.table.table_name} deleted successfully.`
      );

      setConfirmAction(null);

      await loadTables();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  // ==================================
  // REFRESH
  // ==================================

  async function handleRefresh() {
    setSuccess("");
    await loadTables();
  }

  // ==================================
  // LOGOUT
  // ==================================

  function handleLogout() {
    logout();
    navigate("/login");
  }

  // ==================================
  // PAGE UI
  // ==================================

  return (
    <div className="admin-tables-page">

      {/* SIDEBAR */}

      <aside
        className={`admin-tables-sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="admin-tables-brand">
          <div className="admin-tables-brand-icon">
            <Coffee size={24} />
          </div>

          <div>
            <h2>Cafe House</h2>
            <span>ADMINISTRATION</span>
          </div>

          <button
            className="admin-tables-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-tables-nav-label">
          WORKSPACE
        </div>

        <nav className="admin-tables-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            const active = item.path === "/admin/tables";

            return (
              <button
                key={item.path}
                className={`admin-tables-nav-item ${
                  active ? "active" : ""
                }`}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-tables-sidebar-bottom">
          <div className="admin-tables-user">
            <div className="admin-tables-avatar">
              {(user?.full_name || "A")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="admin-tables-user-info">
              <strong>
                {user?.full_name || "Administrator"}
              </strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-tables-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="admin-tables-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      {/* MAIN CONTENT */}

      <main className="admin-tables-main">

        {/* HEADER */}

        <header className="admin-tables-header">
          <button
            className="admin-tables-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="admin-tables-header-title">
            <span>CAFE HOUSE / ADMINISTRATION</span>
            <h1>Table Management</h1>
          </div>

          <div className="admin-tables-header-actions">
            <button
              className="admin-tables-refresh"
              onClick={() => void handleRefresh()}
              title="Refresh tables"
              disabled={loading || saving}
            >
              <RefreshCw
                size={17}
                className={loading ? "admin-tables-spin" : ""}
              />
            </button>

            <div className="admin-tables-header-user">
              <span>
                {user?.full_name || "Administrator"}
              </span>

              <div className="admin-tables-avatar">
                {(user?.full_name || "A")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* WELCOME */}

        <section className="admin-tables-welcome">
          <div>
            <p className="admin-tables-eyebrow">
              TABLE CONTROL
            </p>

            <h2>Every table, under control.</h2>

            <p>
              Manage café seating, monitor table availability,
              and keep your dining area organized.
            </p>
          </div>

          <button
            className="admin-tables-primary-button"
            onClick={openAddModal}
            disabled={saving}
          >
            <Plus size={18} />
            Add New Table
          </button>
        </section>

        {/* ALERTS */}

        {error && (
          <div className="admin-tables-alert error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>

            <button
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="admin-tables-alert success" role="status">
            <CheckCircle2 size={17} />
            <span>{success}</span>

            <button
              onClick={() => setSuccess("")}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="admin-tables-stats">

          <article className="admin-tables-stat-card">
            <div className="admin-tables-stat-icon">
              <Armchair size={21} />
            </div>

            <div>
              <span>Total Tables</span>
              <strong>{totalTables}</strong>
              <small>Registered café tables</small>
            </div>
          </article>

          <article className="admin-tables-stat-card">
            <div className="admin-tables-stat-icon available">
              <CircleCheck size={21} />
            </div>

            <div>
              <span>Available</span>
              <strong>{availableTables}</strong>
              <small>Ready for customers</small>
            </div>
          </article>

          <article className="admin-tables-stat-card">
            <div className="admin-tables-stat-icon occupied">
              <CircleDot size={21} />
            </div>

            <div>
              <span>Occupied</span>
              <strong>{occupiedTables}</strong>
              <small>Currently in use</small>
            </div>
          </article>

          <article className="admin-tables-stat-card">
            <div className="admin-tables-stat-icon reserved">
              <CalendarDays size={21} />
            </div>

            <div>
              <span>Reserved</span>
              <strong>{reservedTables}</strong>
              <small>Reserved for customers</small>
            </div>
          </article>

        </section>

        {/* TABLE WORKSPACE */}

        <section className="admin-tables-workspace">

          <div className="admin-tables-section-heading">
            <div>
              <h3>All Café Tables</h3>
              <p>
                Create, update and monitor your seating
                arrangements.
              </p>
            </div>

            <span className="admin-tables-result-count">
              {filteredTables.length} tables
            </span>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="admin-tables-filters">

            <div className="admin-tables-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search by table name or ID..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="admin-tables-filter-control">
              <Filter size={16} />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as "All" | TableStatus
                  )
                }
              >
                <option value="All">All Table Statuses</option>

                {tableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <ChevronDown size={15} />
            </div>

          </div>

          {/* TABLE */}

          <div className="admin-tables-table-wrap">
            <table className="admin-tables-table">

              <thead>
                <tr>
                  <th>TABLE</th>
                  <th>TABLE ID</th>
                  <th>STATUS</th>
                  <th>CREATED ON</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan={5} className="admin-tables-empty">
                      <RefreshCw
                        size={22}
                        className="admin-tables-spin"
                      />
                      <span>Loading tables...</span>
                    </td>
                  </tr>
                ) : filteredTables.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="admin-tables-empty">
                      <Armchair size={30} />

                      <strong>No tables found</strong>

                      <span>
                        Try changing your filters or add a new table.
                      </span>
                    </td>
                  </tr>
                ) : (
                  filteredTables.map((table) => {
                    const StatusIcon = getStatusIcon(table.status);

                    return (
                      <tr key={table.table_id}>

                        <td>
                          <div className="admin-tables-name">
                            <div className="admin-tables-item-icon">
                              <Armchair size={19} />
                            </div>

                            <strong>{table.table_name}</strong>
                          </div>
                        </td>

                        <td>
                          <span className="admin-tables-id">
                            <Hash size={13} />
                            {table.table_id}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-tables-status ${table.status
                              .toLowerCase()
                              .replaceAll(" ", "-")}`}
                          >
                            <StatusIcon size={14} />
                            {table.status}
                          </span>
                        </td>

                        <td>{formatDate(table.created_at)}</td>

                        <td>
                          <div className="admin-tables-row-actions">

                            <button
                              title="Edit table name"
                              aria-label={`Edit ${table.table_name}`}
                              onClick={() => openEditModal(table)}
                              disabled={saving}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title="Delete table"
                              aria-label={`Delete ${table.table_name}`}
                              className="delete"
                              onClick={() =>
                                setConfirmAction({
                                  type: "delete",
                                  table,
                                })
                              }
                              disabled={saving}
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })
                )}

              </tbody>
            </table>
          </div>

          {/* QUICK STATUS MANAGEMENT */}

          <div className="admin-tables-status-management">

            <div className="admin-tables-status-heading">
              <div>
                <h3>Quick Status Management</h3>
                <p>
                  Change the current seating status of any table.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="admin-tables-empty">
                Loading table statuses...
              </div>
            ) : tables.length === 0 ? (
              <div className="admin-tables-empty">
                No tables available for status management.
              </div>
            ) : (
              <div className="admin-tables-status-grid">
                {tables.map((table) => (
                  <article
                    className="admin-tables-status-card"
                    key={table.table_id}
                  >
                    <div>
                      <strong>{table.table_name}</strong>
                      <span>{table.table_id}</span>
                    </div>

                    <label>
                      <span>Current status</span>

                      <select
                        value={table.status}
                        onChange={(event) =>
                          void handleStatusChange(
                            table,
                            event.target.value as TableStatus
                          )
                        }
                        disabled={saving}
                      >
                        {tableStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                  </article>
                ))}
              </div>
            )}

          </div>

        </section>
      </main>

      {/* ADD / EDIT TABLE MODAL */}

      {showTableModal && (
        <div
          className="admin-tables-modal-backdrop"
          onMouseDown={closeTableModal}
        >
          <section
            className="admin-tables-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-tables-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >

            <div className="admin-tables-modal-header">
              <div>
                <span>TABLE DETAILS</span>

                <h3 id="admin-tables-modal-title">
                  {editingTable ? "Edit Table" : "Add New Table"}
                </h3>

                <p>
                  {editingTable
                    ? "Update the name of this café table."
                    : "Register a new table in your café."}
                </p>
              </div>

              <button
                onClick={closeTableModal}
                aria-label="Close dialog"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTable}>

              <label className="admin-tables-form-label">
                Table Name *

                <input
                  type="text"
                  value={form.table_name}
                  onChange={(event) =>
                    updateForm(event.target.value)
                  }
                  placeholder="e.g. Table 01"
                  minLength={1}
                  maxLength={50}
                  required
                  autoFocus
                  disabled={saving}
                />
              </label>

              {formError && (
                <div className="admin-tables-form-error" role="alert">
                  <AlertTriangle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              {editingTable && (
                <div className="admin-tables-edit-info">
                  <span>Table ID</span>
                  <strong>{editingTable.table_id}</strong>
                </div>
              )}

              <div className="admin-tables-modal-footer">
                <button
                  type="button"
                  className="admin-tables-secondary-button"
                  onClick={closeTableModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-tables-primary-button"
                  disabled={saving}
                >
                  <Save size={17} />

                  {saving
                    ? "Saving..."
                    : editingTable
                      ? "Save Changes"
                      : "Create Table"}
                </button>
              </div>

            </form>
          </section>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {confirmAction?.type === "delete" && (
        <div
          className="admin-tables-modal-backdrop"
          onMouseDown={() =>
            !saving && setConfirmAction(null)
          }
        >
          <section
            className="admin-tables-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="admin-tables-confirm-title"
            onMouseDown={(event) => event.stopPropagation()}
          >

            <div className="admin-tables-confirm-icon">
              <Trash2 size={24} />
            </div>

            <button
              className="admin-tables-confirm-close"
              onClick={() => setConfirmAction(null)}
              disabled={saving}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <h3 id="admin-tables-confirm-title">Delete Table?</h3>

            <p>
              Are you sure you want to permanently delete{" "}
              <strong>{confirmAction.table.table_name}</strong>?
              This action cannot be undone.
            </p>

            <div className="admin-tables-confirm-actions">
              <button
                className="admin-tables-secondary-button"
                onClick={() => setConfirmAction(null)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="admin-tables-danger-button"
                onClick={() => void handleDeleteTable()}
                disabled={saving}
              >
                <Trash2 size={16} />
                {saving ? "Deleting..." : "Delete Table"}
              </button>
            </div>

          </section>
        </div>
      )}

    </div>
  );
}