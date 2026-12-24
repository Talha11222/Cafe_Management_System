
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  LayoutDashboard,
  Coffee,
  Search,
  RefreshCw,
  Plus,
  Package,
  CheckCircle2,
  EyeOff,
  LogOut,
  Menu,
  X,
  SlidersHorizontal,
  Image as ImageIcon,
  Pencil,
  Trash2,
  Power,
  AlertCircle,
  Save,
  AlertTriangle,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  getAdminMenu,
  getAdminMenuItem,
  createAdminMenuItem,
  updateAdminMenuItem,
  updateAdminMenuItemStatus,
  deleteAdminMenuItem,
  type AdminMenuItem,
  type MenuStatus,
  type MenuItemRequest,
} from "../../services/adminMenuApi";

import "./AdminMenuPage.css";

type ProductForm = {
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
  tag: string;
};

type ConfirmationAction = "delete" | "deactivate" | "activate";

const EMPTY_FORM: ProductForm = {
  name: "",
  category: "",
  description: "",
  price: 0,
  image: "",
  tag: "",
};

function formatCurrency(amount: number) {
  return `Rs. ${Number(amount).toLocaleString("en-PK")}`;
}

function AdminMenuPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState<AdminMenuItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState<"All" | MenuStatus>("All");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);

  const [confirmation, setConfirmation] = useState<{
    item: AdminMenuItem;
    action: ConfirmationAction;
  } | null>(null);

  const loadMenu = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await getAdminMenu();
      setItems(response.items || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load menu products."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadMenu();
  }, [loadMenu]);

  const categories = useMemo(() => {
    return [
      "All",
      ...Array.from(
        new Set(items.map((item) => item.category).filter(Boolean))
      ).sort(),
    ];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch) ||
        item.description.toLowerCase().includes(normalizedSearch);

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesStatus =
        status === "All" ||
        (status === "Active" && item.is_active !== false) ||
        (status === "Inactive" && item.is_active === false);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, search, category, status]);

  const activeCount = items.filter(
    (item) => item.is_active !== false
  ).length;

  const inactiveCount = items.length - activeCount;

  // ADD PRODUCT

  const openAddForm = () => {
    setEditingItemId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingItemId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const updateFormField = (
    field: keyof ProductForm,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: field === "price" ? Number(value) : value,
    }));
  };

  const validateForm = () => {
    if (form.name.trim().length < 2) {
      return "Product name must contain at least 2 characters.";
    }

    if (form.category.trim().length < 2) {
      return "Please enter a valid product category.";
    }

    if (form.description.trim().length < 5) {
      return "Description must contain at least 5 characters.";
    }

    if (!Number.isFinite(form.price) || form.price <= 0) {
      return "Please enter a valid price greater than zero.";
    }

    if (form.image.trim().length < 5) {
      return "Please enter a valid product image URL.";
    }

    return "";
  };

  const preparePayload = (): MenuItemRequest => ({
    name: form.name.trim(),
    category: form.category.trim(),
    description: form.description.trim(),
    price: Number(form.price),
    image: form.image.trim(),
    tag: form.tag.trim(),
  });

  const handleCreateProduct = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      await createAdminMenuItem(preparePayload());

      setShowForm(false);
      setForm(EMPTY_FORM);

      setSuccess("Product added successfully.");

      await loadMenu(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create product."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT

  const openEditForm = async (itemId: string) => {
    setFormError("");
    setError("");
    setSuccess("");

    setEditingItemId(itemId);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setEditLoading(true);

    try {
      const response = await getAdminMenuItem(itemId);
      const item = response.item;

      setForm({
        name: item.name,
        category: item.category,
        description: item.description,
        price: Number(item.price),
        image: item.image,
        tag: item.tag || "",
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to load product details."
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleUpdateProduct = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingItemId) return;

    const validationError = validateForm();

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      await updateAdminMenuItem(
        editingItemId,
        preparePayload()
      );

      setShowForm(false);
      setEditingItemId(null);
      setForm(EMPTY_FORM);

      setSuccess("Product updated successfully.");

      await loadMenu(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  // PROFESSIONAL CONFIRMATION POPUP

  const openConfirmation = (
    item: AdminMenuItem,
    action: ConfirmationAction
  ) => {
    setError("");
    setSuccess("");
    setConfirmation({ item, action });
  };

  const closeConfirmation = () => {
    if (actionLoading) return;
    setConfirmation(null);
  };

  const handleConfirmAction = async () => {
    if (!confirmation || actionLoading) return;

    const { item, action } = confirmation;

    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      if (action === "delete") {
        await deleteAdminMenuItem(item.id);

        setSuccess(
          `${item.name} has been permanently deleted.`
        );
      } else if (action === "deactivate") {
        await updateAdminMenuItemStatus(item.id, false);

        setSuccess(
          `${item.name} has been deactivated successfully.`
        );
      } else {
        await updateAdminMenuItemStatus(item.id, true);

        setSuccess(
          `${item.name} is now active and available to customers.`
        );
      }

      setConfirmation(null);

      await loadMenu(true);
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
      ? "Delete this product?"
      : confirmation?.action === "deactivate"
        ? "Deactivate this product?"
        : "Activate this product?";

  const confirmationDescription =
    confirmation?.action === "delete"
      ? "Are you sure you want to permanently delete this product? This action cannot be undone."
      : confirmation?.action === "deactivate"
        ? "This product will no longer be available to customers on your menu. You can activate it again later."
        : "This product will become available to customers and appear on your active menu again.";

  return (
    <div className="admin-menu-page">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-menu-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`admin-menu-sidebar ${
          sidebarOpen ? "admin-menu-sidebar-open" : ""
        }`}
      >
        <div className="admin-menu-brand">
          <div className="admin-menu-brand-icon">
            <Coffee size={24} />
          </div>

          <div>
            <h2>Cafe House</h2>
            <span>ADMINISTRATION</span>
          </div>

          <button
            type="button"
            className="admin-menu-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-menu-nav-label">WORKSPACE</div>

        <nav className="admin-menu-navigation">
          <Link
            to="/admin/dashboard"
            className="admin-menu-nav-link"
            onClick={() => setSidebarOpen(false)}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/admin/menu"
            className="admin-menu-nav-link active"
            onClick={() => setSidebarOpen(false)}
          >
            <Coffee size={19} />
            <span>Menu Management</span>
          </Link>
        </nav>

        <div className="admin-menu-sidebar-bottom">
          <div className="admin-menu-account">
            <div className="admin-menu-avatar">
              {user?.full_name?.charAt(0).toUpperCase() || "A"}
            </div>

            <div className="admin-menu-account-info">
              <strong>{user?.full_name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            type="button"
            className="admin-menu-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}

      <main className="admin-menu-main">
        <header className="admin-menu-header">
          <div className="admin-menu-header-left">
            <button
              type="button"
              className="admin-menu-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="admin-menu-breadcrumb">
                ADMINISTRATION / MENU
              </div>

              <h1>Menu Management</h1>

              <p>
                Manage your café products, prices and availability.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="admin-menu-refresh"
            onClick={() => void loadMenu(true)}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "admin-menu-spin" : ""}
            />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </header>

        {/* WELCOME */}

        <section className="admin-menu-welcome">
          <div>
            <span className="admin-menu-eyebrow">
              CAFE HOUSE CATALOGUE
            </span>

            <h2>Your menu, beautifully managed.</h2>

            <p>
              Add new products, update existing items and control
              what customers can order.
            </p>
          </div>

          <div className="admin-menu-welcome-icon">
            <Coffee size={48} strokeWidth={1.2} />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="admin-menu-stats">
          <article className="admin-menu-stat-card">
            <div className="admin-menu-stat-icon">
              <Package size={21} />
            </div>

            <div>
              <span>Total Products</span>
              <strong>{loading ? "—" : items.length}</strong>
              <small>Products in your catalogue</small>
            </div>
          </article>

          <article className="admin-menu-stat-card">
            <div className="admin-menu-stat-icon active-stat">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <span>Active Products</span>
              <strong>{loading ? "—" : activeCount}</strong>
              <small>Available to customers</small>
            </div>
          </article>

          <article className="admin-menu-stat-card">
            <div className="admin-menu-stat-icon inactive-stat">
              <EyeOff size={21} />
            </div>

            <div>
              <span>Inactive Products</span>
              <strong>{loading ? "—" : inactiveCount}</strong>
              <small>Currently unavailable</small>
            </div>
          </article>
        </section>

        {/* PRODUCT CATALOGUE */}

        <section className="admin-menu-products-section">
          <div className="admin-menu-section-heading">
            <div>
              <span className="admin-menu-eyebrow">
                PRODUCT CATALOGUE
              </span>

              <h2>All Menu Products</h2>

              <p>Review and organise your café menu.</p>
            </div>

            <button
              type="button"
              className="admin-menu-add-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {success && (
            <div className="admin-menu-success" role="status">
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

          {/* FILTERS */}

          <div className="admin-menu-filters">
            <div className="admin-menu-search">
              <Search size={18} />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products, categories..."
              />
            </div>

            <div className="admin-menu-filter-control">
              <SlidersHorizontal size={17} />

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-label="Filter by category"
              >
                {categories.map((itemCategory) => (
                  <option key={itemCategory} value={itemCategory}>
                    {itemCategory === "All"
                      ? "All Categories"
                      : itemCategory}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-menu-filter-control">
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as "All" | MenuStatus)
                }
                aria-label="Filter by availability"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="admin-menu-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>

              <button
                type="button"
                onClick={() => void loadMenu()}
              >
                Try again
              </button>
            </div>
          )}

          {/* PRODUCT TABLE */}

          {loading ? (
            <div className="admin-menu-loading">
              <div className="admin-menu-loader" />
              <p>Loading your menu products...</p>
            </div>
          ) : (
            <div className="admin-menu-table-wrapper">
              <table className="admin-menu-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>CATEGORY</th>
                    <th>PRICE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-menu-product-cell">
                          <div className="admin-menu-product-image">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <ImageIcon size={22} />
                            )}
                          </div>

                          <div className="admin-menu-product-info">
                            <strong>{item.name}</strong>

                            <span>
                              {item.tag || "Cafe House Selection"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="admin-menu-category">
                          {item.category}
                        </span>
                      </td>

                      <td>
                        <strong className="admin-menu-price">
                          {formatCurrency(item.price)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`admin-menu-status ${
                            item.is_active === false
                              ? "status-inactive"
                              : "status-active"
                          }`}
                        >
                          <span />

                          {item.is_active === false
                            ? "Inactive"
                            : "Active"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-menu-actions">
                          <button
                            type="button"
                            className="admin-menu-action-button edit"
                            onClick={() => void openEditForm(item.id)}
                            title="Edit product"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-menu-action-button toggle"
                            onClick={() =>
                              openConfirmation(
                                item,
                                item.is_active === false
                                  ? "activate"
                                  : "deactivate"
                              )
                            }
                            title={
                              item.is_active === false
                                ? "Activate product"
                                : "Deactivate product"
                            }
                            aria-label={
                              item.is_active === false
                                ? `Activate ${item.name}`
                                : `Deactivate ${item.name}`
                            }
                          >
                            <Power size={16} />
                          </button>

                          <button
                            type="button"
                            className="admin-menu-action-button delete"
                            onClick={() =>
                              openConfirmation(item, "delete")
                            }
                            title="Delete product"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredItems.length === 0 && (
                <div className="admin-menu-empty">
                  <Coffee size={32} />

                  <h3>No products found</h3>

                  <p>
                    Try changing your search or selecting another filter.
                  </p>
                </div>
              )}
            </div>
          )}

          {!loading && (
            <div className="admin-menu-table-footer">
              Showing {filteredItems.length} of {items.length} products
            </div>
          )}
        </section>
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}

      {showForm && (
        <div
          className="admin-menu-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <section
            className="admin-menu-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-menu-form-title"
          >
            <div className="admin-menu-modal-heading">
              <div>
                <span className="admin-menu-eyebrow">
                  PRODUCT CATALOGUE
                </span>

                <h2 id="admin-menu-form-title">
                  {editingItemId ? "Edit Product" : "Add New Product"}
                </h2>

                <p>
                  {editingItemId
                    ? "Update the information for this menu item."
                    : "Enter the details of your new menu item."}
                </p>
              </div>

              <button
                type="button"
                className="admin-menu-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            {formError && (
              <div className="admin-menu-form-error" role="alert">
                <AlertCircle size={17} />
                {formError}
              </div>
            )}

            {editLoading ? (
              <div className="admin-menu-loading">
                <div className="admin-menu-loader" />
                <p>Loading product details...</p>
              </div>
            ) : (
              <form
                onSubmit={
                  editingItemId
                    ? handleUpdateProduct
                    : handleCreateProduct
                }
              >
                <div className="admin-menu-form-grid">
                  <label className="admin-menu-form-field">
                    <span>Product Name *</span>

                    <input
                      type="text"
                      value={form.name}
                      onChange={(event) =>
                        updateFormField("name", event.target.value)
                      }
                      placeholder="e.g. Caramel Macchiato"
                      minLength={2}
                      maxLength={100}
                      required
                    />
                  </label>

                  <label className="admin-menu-form-field">
                    <span>Category *</span>

                    <input
                      type="text"
                      list="admin-menu-categories"
                      value={form.category}
                      onChange={(event) =>
                        updateFormField("category", event.target.value)
                      }
                      placeholder="e.g. Specialty Coffee"
                      minLength={2}
                      maxLength={60}
                      required
                    />

                    <datalist id="admin-menu-categories">
                      {categories
                        .filter((value) => value !== "All")
                        .map((value) => (
                          <option key={value} value={value} />
                        ))}
                    </datalist>
                  </label>

                  <label className="admin-menu-form-field">
                    <span>Price (PKR) *</span>

                    <input
                      type="number"
                      value={form.price || ""}
                      onChange={(event) =>
                        updateFormField("price", event.target.value)
                      }
                      placeholder="e.g. 850"
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </label>

                  <label className="admin-menu-form-field">
                    <span>Product Tag</span>

                    <input
                      type="text"
                      value={form.tag}
                      onChange={(event) =>
                        updateFormField("tag", event.target.value)
                      }
                      placeholder="e.g. BEST SELLER or NEW"
                      maxLength={50}
                    />
                  </label>

                  <label className="admin-menu-form-field full-width">
                    <span>Product Image URL *</span>

                    <input
                      type="url"
                      value={form.image}
                      onChange={(event) =>
                        updateFormField("image", event.target.value)
                      }
                      placeholder="https://example.com/product-image.jpg"
                      required
                    />

                    <small>
                      Use a publicly accessible image URL.
                    </small>
                  </label>

                  {form.image.trim() && (
                    <div className="admin-menu-image-preview full-width">
                      <span>IMAGE PREVIEW</span>

                      <img
                        src={form.image}
                        alt="Product preview"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <label className="admin-menu-form-field full-width">
                    <span>Description *</span>

                    <textarea
                      value={form.description}
                      onChange={(event) =>
                        updateFormField(
                          "description",
                          event.target.value
                        )
                      }
                      placeholder="Describe this product..."
                      minLength={5}
                      maxLength={500}
                      rows={4}
                      required
                    />
                  </label>
                </div>

                <div className="admin-menu-form-actions">
                  <button
                    type="button"
                    className="admin-menu-cancel-button"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="admin-menu-save-button"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <RefreshCw
                          size={17}
                          className="admin-menu-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} />

                        {editingItemId
                          ? "Update Product"
                          : "Save Product"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {/* PREMIUM CONFIRMATION POPUP */}

      {confirmation && (
        <div
          className="admin-confirm-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeConfirmation();
            }
          }}
        >
          <section
            className="admin-confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-description"
          >
            <button
              type="button"
              className="admin-confirm-close"
              onClick={closeConfirmation}
              disabled={actionLoading}
              aria-label="Close confirmation"
            >
              <X size={19} />
            </button>

            <div
              className={`admin-confirm-icon ${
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

            <span className="admin-confirm-eyebrow">
              CAFE HOUSE / PRODUCT MANAGEMENT
            </span>

            <h2 id="confirm-title">
              {confirmationTitle}
            </h2>

            <p
              className="admin-confirm-description"
              id="confirm-description"
            >
              {confirmationDescription}
            </p>

            <div className="admin-confirm-product">
              <div className="admin-confirm-product-image">
                {confirmation.item.image ? (
                  <img
                    src={confirmation.item.image}
                    alt={confirmation.item.name}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Coffee size={22} />
                )}
              </div>

              <div>
                <strong>{confirmation.item.name}</strong>
                <span>{confirmation.item.category}</span>
              </div>

              <strong className="admin-confirm-price">
                {formatCurrency(confirmation.item.price)}
              </strong>
            </div>

            {confirmation.action === "delete" && (
              <p className="admin-confirm-warning-note">
                <AlertCircle size={15} />
                This product will be permanently removed from your catalogue.
              </p>
            )}

            <div className="admin-confirm-actions">
              <button
                type="button"
                className="admin-confirm-cancel"
                onClick={closeConfirmation}
                disabled={actionLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className={`admin-confirm-submit ${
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
                      className="admin-menu-spin"
                    />
                    Processing...
                  </>
                ) : confirmation.action === "delete" ? (
                  <>
                    <Trash2 size={16} />
                    Delete Product
                  </>
                ) : confirmation.action === "deactivate" ? (
                  <>
                    <Power size={16} />
                    Deactivate Product
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    Activate Product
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

export default AdminMenuPage;
