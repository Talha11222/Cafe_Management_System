
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Package,
  RefreshCw,
  Search,
  Send,
  X,
} from "lucide-react";

import {
  createShortageReport,
  getShortageReports,
  getStaffInventory,
  type InventoryShortageReport,
  type StaffInventoryItem,
} from "../../services/staffInventoryApi";

import "./StaffInventoryPage.css";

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

export default function StaffInventoryPage() {
  const [items, setItems] = useState<StaffInventoryItem[]>([]);
  const [reports, setReports] = useState<InventoryShortageReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedItem, setSelectedItem] =
    useState<StaffInventoryItem | null>(null);

  const [requiredQuantity, setRequiredQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">(
    "Medium"
  );

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [inventoryData, reportData] = await Promise.all([
        getStaffInventory(),
        getShortageReports(),
      ]);

      setItems(inventoryData.items);
      setReports(reportData);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load inventory information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(items.map((item) => item.category))).sort(),
    ],
    [items]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesStock =
        stockFilter === "All" || item.stock_status === stockFilter;

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [items, search, category, stockFilter]);

  const lowStockCount = useMemo(
    () => items.filter((item) => item.stock_status === "Low Stock").length,
    [items]
  );

  const pendingReports = useMemo(
    () => reports.filter((report) => report.status === "Pending").length,
    [reports]
  );

  function openReportModal(item: StaffInventoryItem) {
    setSelectedItem(item);
    setRequiredQuantity("");
    setDescription("");
    setPriority("Medium");
    setError("");
    setSuccess("");
    setShowReportModal(true);
  }

  function closeReportModal() {
    if (submitting) return;

    setShowReportModal(false);
    setSelectedItem(null);
  }

  async function handleSubmitReport(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!selectedItem) return;

    if (description.trim().length < 5) {
      setError("Please provide a description of at least 5 characters.");
      return;
    }

    const quantity = requiredQuantity.trim()
      ? Number(requiredQuantity)
      : undefined;

    if (
      requiredQuantity.trim() &&
      (!Number.isFinite(quantity) || quantity! <= 0)
    ) {
      setError("Please enter a valid required quantity.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const newReport = await createShortageReport({
        inventory_id: selectedItem.inventory_id,
        required_quantity: quantity,
        description: description.trim(),
        priority,
      });

      setReports((previous) => [newReport, ...previous]);
      setShowReportModal(false);
      setSelectedItem(null);
      setRequiredQuantity("");
      setDescription("");
      setPriority("Medium");
      setSuccess("Shortage report submitted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit shortage report."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="staff-inventory-page">
      <div className="staff-inventory-container">
        <section className="staff-inventory-heading">
          <div>
            <span className="staff-inventory-eyebrow">
              <span />
              STAFF WORKSPACE
            </span>

            <h1>
              Inventory <em>Overview.</em>
            </h1>

            <p>
              Monitor available stock and report items that need attention.
            </p>
          </div>

          <button
            type="button"
            className="staff-inventory-refresh"
            onClick={() => void loadInventory()}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "staff-inventory-spinning" : ""}
            />
            Refresh
          </button>
        </section>

        {error && !showReportModal && (
          <div className="staff-inventory-alert error" role="alert">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {success && (
          <div className="staff-inventory-alert success" role="status">
            <CheckCircle2 size={17} />
            {success}
          </div>
        )}

        <section className="staff-inventory-stats">
          <article className="staff-inventory-stat">
            <span className="staff-inventory-stat-icon">
              <Package size={21} />
            </span>

            <span>Total Inventory Items</span>

            <strong>{loading ? "—" : items.length}</strong>

            <small>Items available to view</small>
          </article>

          <article className="staff-inventory-stat">
            <span className="staff-inventory-stat-icon warning">
              <AlertTriangle size={21} />
            </span>

            <span>Low Stock Items</span>

            <strong>{loading ? "—" : lowStockCount}</strong>

            <small>Items requiring attention</small>
          </article>

          <article className="staff-inventory-stat">
            <span className="staff-inventory-stat-icon">
              <ClipboardList size={21} />
            </span>

            <span>Shortage Reports</span>

            <strong>{loading ? "—" : reports.length}</strong>

            <small>Reports submitted by staff</small>
          </article>

          <article className="staff-inventory-stat">
            <span className="staff-inventory-stat-icon warning">
              <AlertCircle size={21} />
            </span>

            <span>Pending Reports</span>

            <strong>{loading ? "—" : pendingReports}</strong>

            <small>Awaiting administrator review</small>
          </article>
        </section>

        <section className="staff-inventory-section">
          <div className="staff-inventory-section-heading">
            <div>
              <span>STOCK MONITORING</span>
              <h2>Available Inventory</h2>
              <p>View current quantities and identify low-stock items.</p>
            </div>
          </div>

          <div className="staff-inventory-filters">
            <div className="staff-inventory-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search inventory items..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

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

            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
              aria-label="Filter by stock status"
            >
              <option value="All">All Stock Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
            </select>
          </div>

          {loading ? (
            <div className="staff-inventory-empty">
              <RefreshCw
                size={25}
                className="staff-inventory-spinning"
              />
              <p>Loading inventory...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="staff-inventory-empty">
              <Package size={32} />
              <h3>No inventory items found</h3>
              <p>
                Try changing your search or filter settings.
              </p>
            </div>
          ) : (
            <div className="staff-inventory-table-wrapper">
              <table className="staff-inventory-table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Category</th>
                    <th>Available Quantity</th>
                    <th>Minimum Stock</th>
                    <th>Stock Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredItems.map((item) => (
                    <tr key={item.inventory_id}>
                      <td>
                        <strong>{item.name}</strong>
                        {item.description && (
                          <small>{item.description}</small>
                        )}
                      </td>

                      <td>{item.category}</td>

                      <td>
                        <strong>
                          {item.quantity.toLocaleString("en-PK")}{" "}
                          {item.unit}
                        </strong>
                      </td>

                      <td>
                        {item.min_stock.toLocaleString("en-PK")}{" "}
                        {item.unit}
                      </td>

                      <td>
                        <span
                          className={`staff-inventory-status ${
                            item.stock_status === "Low Stock"
                              ? "low"
                              : "available"
                          }`}
                        >
                          {item.stock_status === "Low Stock" ? (
                            <AlertTriangle size={13} />
                          ) : (
                            <CheckCircle2 size={13} />
                          )}
                          {item.stock_status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="staff-inventory-report-button"
                          onClick={() => openReportModal(item)}
                        >
                          Report Shortage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && (
            <div className="staff-inventory-table-footer">
              Showing {filteredItems.length} of {items.length} inventory items
            </div>
          )}
        </section>

        <section className="staff-inventory-section staff-inventory-reports">
          <div className="staff-inventory-section-heading">
            <div>
              <span>SHORTAGE TRACKING</span>
              <h2>My Shortage Reports</h2>
              <p>
                Track reports submitted by staff for administrator review.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="staff-inventory-empty">
              <RefreshCw
                size={23}
                className="staff-inventory-spinning"
              />
              <p>Loading shortage reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="staff-inventory-empty">
              <ClipboardList size={32} />
              <h3>No shortage reports yet</h3>
              <p>
                Reports you submit will appear here.
              </p>
            </div>
          ) : (
            <div className="staff-inventory-table-wrapper">
              <table className="staff-inventory-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Available</th>
                    <th>Required</th>
                    <th>Priority</th>
                    <th>Description</th>
                    <th>Date Reported</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr key={report.report_id}>
                      <td>
                        <strong>{report.item_name}</strong>
                      </td>

                      <td>
                        {report.available_quantity} {report.unit}
                      </td>

                      <td>
                        {report.required_quantity != null
                          ? `${report.required_quantity} ${report.unit}`
                          : "Not specified"}
                      </td>

                      <td>
                        <span
                          className={`staff-inventory-priority ${report.priority.toLowerCase()}`}
                        >
                          {report.priority}
                        </span>
                      </td>

                      <td className="staff-inventory-description">
                        {report.description}
                      </td>

                      <td>{formatDate(report.created_at)}</td>

                      <td>
                        <span
                          className={`staff-inventory-report-status ${report.status.toLowerCase()}`}
                        >
                          {report.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="staff-inventory-footer">
          <span>CAFE HOUSE</span>
          <span>GOOD COFFEE. GOOD SERVICE.</span>
        </footer>
      </div>

      {showReportModal && selectedItem && (
        <div
          className="staff-inventory-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeReportModal();
            }
          }}
        >
          <section
            className="staff-inventory-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortage-modal-title"
          >
            <div className="staff-inventory-modal-heading">
              <div>
                <span>INVENTORY SHORTAGE</span>
                <h2 id="shortage-modal-title">
                  Report an Item
                </h2>
              </div>

              <button
                type="button"
                className="staff-inventory-modal-close"
                onClick={closeReportModal}
                disabled={submitting}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <div className="staff-inventory-selected-item">
              <Package size={20} />

              <div>
                <strong>{selectedItem.name}</strong>
                <small>
                  Available: {selectedItem.quantity} {selectedItem.unit}
                </small>
              </div>
            </div>

            <form
              className="staff-inventory-form"
              onSubmit={handleSubmitReport}
            >
              <label htmlFor="requiredQuantity">
                Required Quantity
                <span>Optional</span>
              </label>

              <input
                id="requiredQuantity"
                type="number"
                min="0.01"
                step="any"
                placeholder={`Enter quantity in ${selectedItem.unit}`}
                value={requiredQuantity}
                onChange={(event) =>
                  setRequiredQuantity(event.target.value)
                }
              />

              <label htmlFor="shortagePriority">
                Priority
              </label>

              <select
                id="shortagePriority"
                value={priority}
                onChange={(event) =>
                  setPriority(
                    event.target.value as "Low" | "Medium" | "High"
                  )
                }
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              <label htmlFor="shortageDescription">
                Shortage Description
              </label>

              <textarea
                id="shortageDescription"
                rows={4}
                minLength={5}
                maxLength={500}
                required
                placeholder="Describe why this item needs replenishment..."
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
              />

              {error && (
                <div
                  className="staff-inventory-alert error"
                  role="alert"
                >
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="staff-inventory-form-actions">
                <button
                  type="button"
                  className="staff-inventory-cancel-button"
                  onClick={closeReportModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="staff-inventory-submit-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <RefreshCw
                        size={16}
                        className="staff-inventory-spinning"
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Submit Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
