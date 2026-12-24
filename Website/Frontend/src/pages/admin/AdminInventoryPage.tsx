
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
  Bot,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  X,
  Boxes,
  AlertTriangle,
  CircleDollarSign,
  PackageX,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  ChevronDown,
  LogOut,
  Menu,
  Save,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getAdminInventory,
  createAdminInventoryItem,
  updateAdminInventoryItem,
  updateInventoryStock,
  deleteAdminInventoryItem,
  getAdminShortageReports,
  updateShortageReportStatus,
  type AdminInventoryItem,
  type InventoryItemRequest,
  type InventoryUnit,
  type ShortageReport,
  type ShortageReportStatus,
} from "../../services/adminInventoryApi";

import "./AdminInventoryPage.css";

type InventoryForm = {
  name: string;
  category: string;
  quantity: string;
  unit: InventoryUnit;
  unit_price: string;
  min_stock: string;
  description: string;
};

type ConfirmAction =
  | { type: "delete"; item: AdminInventoryItem }
  | { type: "shortage"; report: ShortageReport; status: ShortageReportStatus }
  | null;

const emptyForm: InventoryForm = {
  name: "",
  category: "",
  quantity: "0",
  unit: "kg",
  unit_price: "0",
  min_stock: "0",
  description: "",
};

const inventoryUnits: InventoryUnit[] = [
  "kg",
  "grams",
  "litres",
  "ml",
  "pieces",
  "bottles",
  "packs",
];

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Menu Management", icon: Coffee, path: "/admin/menu" },
  { label: "Inventory Management", icon: Package, path: "/admin/inventory" },
  { label: "Staff Accounts", icon: Users, path: "/admin/staff" },
  { label: "Reservations", icon: CalendarDays, path: "/admin/reservations" },
  { label: "Table Management", icon: Armchair, path: "/admin/tables" },
  { label: "Financial Reports", icon: ChartNoAxesCombined, path: "/admin/reports" },
  { label: "AI Business Assistant", icon: Bot, path: "/admin/assistant" },
];

function formatPKR(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`;
}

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

function getItemStatus(item: AdminInventoryItem) {
  if (Number(item.quantity) <= 0) return "Out of Stock";
  if (Number(item.quantity) <= Number(item.min_stock)) return "Low Stock";
  return "In Stock";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AdminInventoryPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [items, setItems] = useState<AdminInventoryItem[]>([]);
  const [reports, setReports] = useState<ShortageReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [reportFilter, setReportFilter] = useState("All");

  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminInventoryItem | null>(null);
  const [form, setForm] = useState<InventoryForm>(emptyForm);

  const [stockItem, setStockItem] = useState<AdminInventoryItem | null>(null);
  const [stockQuantity, setStockQuantity] = useState("");

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "shortages">("inventory");

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminInventory();
      setItems(response.items || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);

    try {
      const response = await getAdminShortageReports();
      setReports(response.reports || response.items || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setReportsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadInventory(), loadReports()]);
  }, [loadInventory, loadReports]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(new Set(items.map((item) => item.category).filter(Boolean))).sort(),
    ];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch) ||
        item.inventory_id.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      const status = getItemStatus(item);
      const matchesStatus =
        statusFilter === "All" || status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, search, categoryFilter, statusFilter]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      return reportFilter === "All" || report.status === reportFilter;
    });
  }, [reports, reportFilter]);

  const totalStockValue = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total + Number(item.quantity || 0) * Number(item.unit_price || 0),
        0
      ),
    [items]
  );

  const lowStockCount = items.filter(
    (item) => Number(item.quantity) > 0 && Number(item.quantity) <= Number(item.min_stock)
  ).length;

  const outOfStockCount = items.filter(
    (item) => Number(item.quantity) <= 0
  ).length;

  const pendingReports = reports.filter(
    (report) => report.status === "Pending"
  ).length;

  function openAddModal() {
    setEditingItem(null);
    setForm(emptyForm);
    setShowItemModal(true);
    setError("");
    setSuccess("");
  }

  function openEditModal(item: AdminInventoryItem) {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      quantity: String(item.quantity),
      unit: item.unit,
      unit_price: String(item.unit_price),
      min_stock: String(item.min_stock),
      description: item.description || "",
    });
    setShowItemModal(true);
    setError("");
    setSuccess("");
  }

  function closeItemModal() {
    if (saving) return;
    setShowItemModal(false);
    setEditingItem(null);
    setForm(emptyForm);
  }

  function updateForm<K extends keyof InventoryForm>(
    key: K,
    value: InventoryForm[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSaveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unit_price);
    const minStock = Number(form.min_stock);

    if (!form.name.trim() || !form.category.trim()) {
      setError("Item name and category are required.");
      return;
    }

    if (
      !Number.isFinite(quantity) ||
      !Number.isFinite(unitPrice) ||
      !Number.isFinite(minStock) ||
      quantity < 0 ||
      unitPrice < 0 ||
      minStock < 0
    ) {
      setError("Enter valid non-negative numbers for stock and prices.");
      return;
    }

    const payload: InventoryItemRequest = {
      name: form.name.trim(),
      category: form.category.trim(),
      quantity,
      unit: form.unit,
      unit_price: unitPrice,
      min_stock: minStock,
      description: form.description.trim() || null,
    };

    setSaving(true);
    setError("");

    try {
      if (editingItem) {
        await updateAdminInventoryItem(editingItem.inventory_id, payload);
        setSuccess("Inventory item updated successfully.");
      } else {
        await createAdminInventoryItem(payload);
        setSuccess("Inventory item added successfully.");
      }

      setShowItemModal(false);
      setEditingItem(null);
      setForm(emptyForm);
      await loadInventory();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function openStockModal(item: AdminInventoryItem) {
    setStockItem(item);
    setStockQuantity(String(item.quantity));
    setError("");
    setSuccess("");
  }

  async function handleStockUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!stockItem) return;

    const quantity = Number(stockQuantity);

    if (!Number.isFinite(quantity) || quantity < 0) {
      setError("Enter a valid stock quantity. It cannot be negative.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await updateInventoryStock(stockItem.inventory_id, quantity);
      setSuccess(`${stockItem.name} stock quantity updated.`);
      setStockItem(null);
      await loadInventory();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmedAction() {
    if (!confirmAction) return;

    setSaving(true);
    setError("");

    try {
      if (confirmAction.type === "delete") {
        await deleteAdminInventoryItem(confirmAction.item.inventory_id);
        setSuccess(`${confirmAction.item.name} was deleted.`);
        await loadInventory();
      } else {
        await updateShortageReportStatus(
          confirmAction.report.report_id,
          confirmAction.status
        );
        setSuccess(
          `Shortage report marked ${confirmAction.status.toLowerCase()}.`
        );
        await loadReports();
      }

      setConfirmAction(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="admin-inventory-page">
      <aside className={`admin-inventory-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-inventory-brand">
          <div className="admin-inventory-brand-icon">
            <Coffee size={24} />
          </div>
          <div>
            <h2>Cafe House</h2>
            <span>ADMINISTRATION</span>
          </div>
          <button
            className="admin-inventory-mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-inventory-nav-label">WORKSPACE</div>

        <nav className="admin-inventory-nav">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.path === "/admin/inventory";

            return (
              <button
                key={item.path}
                className={`admin-inventory-nav-item ${active ? "active" : ""}`}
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

        <div className="admin-inventory-sidebar-bottom">
          <div className="admin-inventory-user">
            <div className="admin-inventory-avatar">
              {(user?.full_name || "A").charAt(0).toUpperCase()}
            </div>
            <div className="admin-inventory-user-info">
              <strong>{user?.full_name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-inventory-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="admin-inventory-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <main className="admin-inventory-main">
        <header className="admin-inventory-header">
          <button
            className="admin-inventory-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="admin-inventory-header-title">
            <span>CAFE HOUSE / ADMINISTRATION</span>
            <h1>Inventory Management</h1>
          </div>

          <div className="admin-inventory-header-actions">
            <button
              className="admin-inventory-refresh"
              onClick={() => void refreshAll()}
              title="Refresh inventory"
            >
              <RefreshCw size={17} />
            </button>
            <div className="admin-inventory-header-user">
              <span>{user?.full_name || "Administrator"}</span>
              <div className="admin-inventory-avatar">
                {(user?.full_name || "A").charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <section className="admin-inventory-welcome">
          <div>
            <p className="admin-inventory-eyebrow">INVENTORY CONTROL</p>
            <h2>Keep every ingredient in check.</h2>
            <p>
              Monitor stock levels, manage supplies and respond to staff
              shortage reports from one place.
            </p>
          </div>

          <button
            className="admin-inventory-primary-button"
            onClick={openAddModal}
          >
            <Plus size={18} />
            Add Inventory Item
          </button>
        </section>

        {error && (
          <div className="admin-inventory-alert error">
            <AlertTriangle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="admin-inventory-alert success">
            <CheckCircle2 size={17} />
            <span>{success}</span>
            <button onClick={() => setSuccess("")} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <section className="admin-inventory-stats">
          <article className="admin-inventory-stat-card">
            <div className="admin-inventory-stat-icon">
              <Boxes size={21} />
            </div>
            <div>
              <span>Total Inventory Items</span>
              <strong>{items.length}</strong>
              <small>Registered supplies</small>
            </div>
          </article>

          <article className="admin-inventory-stat-card">
            <div className="admin-inventory-stat-icon warning">
              <AlertTriangle size={21} />
            </div>
            <div>
              <span>Low Stock</span>
              <strong>{lowStockCount}</strong>
              <small>Items need attention</small>
            </div>
          </article>

          <article className="admin-inventory-stat-card">
            <div className="admin-inventory-stat-icon danger">
              <PackageX size={21} />
            </div>
            <div>
              <span>Out of Stock</span>
              <strong>{outOfStockCount}</strong>
              <small>Items at zero quantity</small>
            </div>
          </article>

          <article className="admin-inventory-stat-card">
            <div className="admin-inventory-stat-icon gold">
              <CircleDollarSign size={21} />
            </div>
            <div>
              <span>Total Stock Value</span>
              <strong>{formatPKR(totalStockValue)}</strong>
              <small>Current quantity × unit price</small>
            </div>
          </article>
        </section>

        <section className="admin-inventory-workspace">
          <div className="admin-inventory-tabs">
            <button
              className={activeTab === "inventory" ? "active" : ""}
              onClick={() => setActiveTab("inventory")}
            >
              <Package size={17} />
              Inventory Items
              <span>{items.length}</span>
            </button>

            <button
              className={activeTab === "shortages" ? "active" : ""}
              onClick={() => setActiveTab("shortages")}
            >
              <ClipboardList size={17} />
              Staff Shortage Reports
              <span className={pendingReports > 0 ? "pending-count" : ""}>
                {pendingReports}
              </span>
            </button>
          </div>

          {activeTab === "inventory" ? (
            <section className="admin-inventory-products-section">
              <div className="admin-inventory-section-heading">
                <div>
                  <h3>Inventory Overview</h3>
                  <p>Manage ingredients, supplies and stock quantities.</p>
                </div>
                <span className="admin-inventory-result-count">
                  {filteredItems.length} items
                </span>
              </div>

              <div className="admin-inventory-filters">
                <div className="admin-inventory-search">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search inventory items..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  {search && (
                    <button onClick={() => setSearch("")} aria-label="Clear search">
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="admin-inventory-filter-control">
                  <Filter size={16} />
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category === "All" ? "All Categories" : category}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>

                <div className="admin-inventory-filter-control">
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                  >
                    <option value="All">All Stock Status</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="admin-inventory-table-wrap">
                <table className="admin-inventory-table">
                  <thead>
                    <tr>
                      <th>ITEM</th>
                      <th>CATEGORY</th>
                      <th>QUANTITY</th>
                      <th>MIN. STOCK</th>
                      <th>UNIT PRICE</th>
                      <th>STOCK VALUE</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={8} className="admin-inventory-empty">
                          <RefreshCw size={22} className="admin-inventory-spin" />
                          <span>Loading inventory...</span>
                        </td>
                      </tr>
                    ) : filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="admin-inventory-empty">
                          <Package size={28} />
                          <strong>No inventory items found</strong>
                          <span>
                            Try changing your filters or add a new inventory item.
                          </span>
                        </td>
                      </tr>
                    ) : (
                      filteredItems.map((item) => {
                        const status = getItemStatus(item);

                        return (
                          <tr key={item.inventory_id}>
                            <td>
                              <div className="admin-inventory-item-name">
                                <div className="admin-inventory-item-icon">
                                  <Package size={18} />
                                </div>
                                <div>
                                  <strong>{item.name}</strong>
                                  <small>{item.inventory_id}</small>
                                </div>
                              </div>
                            </td>
                            <td>{item.category}</td>
                            <td>
                              <strong>
                                {Number(item.quantity).toLocaleString()} {item.unit}
                              </strong>
                            </td>
                            <td>
                              {Number(item.min_stock).toLocaleString()} {item.unit}
                            </td>
                            <td>{formatPKR(Number(item.unit_price))}</td>
                            <td>
                              {formatPKR(
                                Number(item.quantity) * Number(item.unit_price)
                              )}
                            </td>
                            <td>
                              <span
                                className={`admin-inventory-status ${status
                                  .toLowerCase()
                                  .replaceAll(" ", "-")}`}
                              >
                                {status}
                              </span>
                            </td>
                            <td>
                              <div className="admin-inventory-row-actions">
                                <button
                                  title="Update stock"
                                  onClick={() => openStockModal(item)}
                                >
                                  <Boxes size={16} />
                                </button>
                                <button
                                  title="Edit item"
                                  onClick={() => openEditModal(item)}
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  title="Delete item"
                                  className="delete"
                                  onClick={() =>
                                    setConfirmAction({ type: "delete", item })
                                  }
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
            </section>
          ) : (
            <section className="admin-inventory-products-section">
              <div className="admin-inventory-section-heading">
                <div>
                  <h3>Staff Shortage Reports</h3>
                  <p>Review stock requests and shortages reported by café staff.</p>
                </div>

                <div className="admin-inventory-filter-control">
                  <select
                    value={reportFilter}
                    onChange={(event) => setReportFilter(event.target.value)}
                  >
                    <option value="All">All Reports</option>
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="admin-inventory-report-summary">
                <span>
                  <Clock3 size={16} />
                  {pendingReports} pending reports need review
                </span>
              </div>

              <div className="admin-inventory-reports-list">
                {reportsLoading ? (
                  <div className="admin-inventory-empty">
                    <RefreshCw size={22} className="admin-inventory-spin" />
                    <span>Loading shortage reports...</span>
                  </div>
                ) : filteredReports.length === 0 ? (
                  <div className="admin-inventory-empty">
                    <ClipboardList size={28} />
                    <strong>No shortage reports found</strong>
                    <span>Staff shortage reports will appear here.</span>
                  </div>
                ) : (
                  filteredReports.map((report) => (
                    <article
                      className="admin-inventory-report-card"
                      key={report.report_id}
                    >
                      <div className="admin-inventory-report-top">
                        <div>
                          <span className="admin-inventory-report-id">
                            {report.report_id}
                          </span>
                          <h4>{report.item_name}</h4>
                          <p>{report.category}</p>
                        </div>

                        <div className="admin-inventory-report-badges">
                          <span
                            className={`admin-inventory-priority ${report.priority.toLowerCase()}`}
                          >
                            {report.priority} Priority
                          </span>
                          <span
                            className={`admin-inventory-report-status ${report.status.toLowerCase()}`}
                          >
                            {report.status}
                          </span>
                        </div>
                      </div>

                      <div className="admin-inventory-report-details">
                        <div>
                          <span>Available quantity</span>
                          <strong>
                            {report.available_quantity} {report.unit}
                          </strong>
                        </div>
                        <div>
                          <span>Required quantity</span>
                          <strong>
                            {report.required_quantity == null
                              ? "Not specified"
                              : `${report.required_quantity} ${report.unit}`}
                          </strong>
                        </div>
                        <div>
                          <span>Reported on</span>
                          <strong>{formatDate(report.created_at)}</strong>
                        </div>
                      </div>

                      {report.description && (
                        <p className="admin-inventory-report-description">
                          {report.description}
                        </p>
                      )}

                      {report.status !== "Resolved" && (
                        <div className="admin-inventory-report-actions">
                          {report.status === "Pending" && (
                            <button
                              className="admin-inventory-secondary-button"
                              onClick={() =>
                                setConfirmAction({
                                  type: "shortage",
                                  report,
                                  status: "Reviewed",
                                })
                              }
                            >
                              <Eye size={16} />
                              Mark as Reviewed
                            </button>
                          )}

                          <button
                            className="admin-inventory-primary-button small"
                            onClick={() =>
                              setConfirmAction({
                                type: "shortage",
                                report,
                                status: "Resolved",
                              })
                            }
                          >
                            <CheckCircle2 size={16} />
                            Mark as Resolved
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            </section>
          )}
        </section>
      </main>

      {showItemModal && (
        <div className="admin-inventory-modal-backdrop" onMouseDown={closeItemModal}>
          <section
            className="admin-inventory-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="admin-inventory-modal-header">
              <div>
                <span>INVENTORY DETAILS</span>
                <h3>{editingItem ? "Edit Inventory Item" : "Add Inventory Item"}</h3>
                <p>
                  Enter the item information and stock details below.
                </p>
              </div>
              <button onClick={closeItemModal} aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveItem}>
              <div className="admin-inventory-form-grid">
                <label className="full">
                  Item Name *
                  <input
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder="e.g. Arabica Coffee Beans"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Category *
                  <input
                    value={form.category}
                    onChange={(event) =>
                      updateForm("category", event.target.value)
                    }
                    placeholder="e.g. Coffee"
                    minLength={2}
                    maxLength={60}
                    required
                    list="admin-inventory-categories"
                  />
                  <datalist id="admin-inventory-categories">
                    {categories
                      .filter((category) => category !== "All")
                      .map((category) => (
                        <option key={category} value={category} />
                      ))}
                  </datalist>
                </label>

                <label>
                  Unit *
                  <select
                    value={form.unit}
                    onChange={(event) =>
                      updateForm("unit", event.target.value as InventoryUnit)
                    }
                  >
                    {inventoryUnits.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Current Quantity *
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.quantity}
                    onChange={(event) => updateForm("quantity", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Minimum Stock *
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.min_stock}
                    onChange={(event) => updateForm("min_stock", event.target.value)}
                    required
                  />
                </label>

                <label>
                  Purchase Price / Unit (PKR) *
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.unit_price}
                    onChange={(event) => updateForm("unit_price", event.target.value)}
                    required
                  />
                </label>

                <label className="full">
                  Description
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={form.description}
                    onChange={(event) =>
                      updateForm("description", event.target.value)
                    }
                    placeholder="Optional notes about this inventory item..."
                  />
                </label>
              </div>

              <div className="admin-inventory-modal-footer">
                <button
                  type="button"
                  className="admin-inventory-secondary-button"
                  onClick={closeItemModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-inventory-primary-button"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Add Item"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {stockItem && (
        <div
          className="admin-inventory-modal-backdrop"
          onMouseDown={() => !saving && setStockItem(null)}
        >
          <section
            className="admin-inventory-modal admin-inventory-stock-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="admin-inventory-modal-header">
              <div>
                <span>STOCK ADJUSTMENT</span>
                <h3>Update Stock Quantity</h3>
                <p>{stockItem.name}</p>
              </div>
              <button
                onClick={() => setStockItem(null)}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleStockUpdate}>
              <div className="admin-inventory-current-stock">
                <span>Current stock</span>
                <strong>
                  {stockItem.quantity} {stockItem.unit}
                </strong>
              </div>

              <label>
                New Quantity ({stockItem.unit}) *
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={stockQuantity}
                  onChange={(event) => setStockQuantity(event.target.value)}
                  required
                  autoFocus
                />
              </label>

              <p className="admin-inventory-field-hint">
                Enter the new total quantity, not the amount to add or subtract.
              </p>

              <div className="admin-inventory-modal-footer">
                <button
                  type="button"
                  className="admin-inventory-secondary-button"
                  onClick={() => setStockItem(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-inventory-primary-button"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving ? "Updating..." : "Update Stock"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {confirmAction && (
        <div
          className="admin-inventory-modal-backdrop"
          onMouseDown={() => !saving && setConfirmAction(null)}
        >
          <section
            className="admin-inventory-confirm-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="admin-inventory-confirm-icon">
              {confirmAction.type === "delete" ? (
                <Trash2 size={24} />
              ) : (
                <ClipboardList size={24} />
              )}
            </div>

            <button
              className="admin-inventory-confirm-close"
              onClick={() => setConfirmAction(null)}
              disabled={saving}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <h3>
              {confirmAction.type === "delete"
                ? "Delete Inventory Item?"
                : `Mark Report ${confirmAction.status}?`}
            </h3>

            <p>
              {confirmAction.type === "delete"
                ? `Are you sure you want to permanently delete "${confirmAction.item.name}"? This action cannot be undone.`
                : `Confirm that the shortage report for "${confirmAction.report.item_name}" should be marked ${confirmAction.status.toLowerCase()}.`}
            </p>

            <div className="admin-inventory-confirm-actions">
              <button
                className="admin-inventory-secondary-button"
                onClick={() => setConfirmAction(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="admin-inventory-primary-button"
                onClick={() => void handleConfirmedAction()}
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : confirmAction.type === "delete"
                    ? "Delete Item"
                    : "Confirm"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
