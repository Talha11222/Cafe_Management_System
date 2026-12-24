
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Armchair,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Users,
  Utensils,
} from "lucide-react";

import {
  getStaffTables,
  updateStaffTableStatus,
  type StaffTable,
  type TableStatus,
} from "../../services/staffTableApi";

import "./StaffTablesPage.css";

type FilterStatus = "All" | TableStatus;

const filters: FilterStatus[] = [
  "All",
  "Available",
  "Occupied",
  "Reserved",
];

function StaffTablesPage() {
  const [tables, setTables] = useState<StaffTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] =
    useState<FilterStatus>("All");
  const [updatingTable, setUpdatingTable] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadTables = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getStaffTables();

      setTables(response.tables || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load tables."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const statistics = useMemo(() => {
    return {
      total: tables.length,
      available: tables.filter(
        (table) => table.status === "Available"
      ).length,
      occupied: tables.filter(
        (table) => table.status === "Occupied"
      ).length,
      reserved: tables.filter(
        (table) => table.status === "Reserved"
      ).length,
    };
  }, [tables]);

  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      const matchesSearch = table.table_name
        .toLowerCase()
        .includes(search.toLowerCase().trim());

      const matchesFilter =
        selectedFilter === "All" ||
        table.status === selectedFilter;

      return matchesSearch && matchesFilter;
    });
  }, [tables, search, selectedFilter]);

  const handleStatusChange = async (
    tableId: string,
    status: TableStatus
  ) => {
    try {
      setUpdatingTable(tableId);
      setError("");

      const updatedTable = await updateStaffTableStatus(
        tableId,
        status
      );

      setTables((previous) =>
        previous.map((table) =>
          table.table_id === tableId ? updatedTable : table
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update table status."
      );
    } finally {
      setUpdatingTable(null);
    }
  };

  const getStatusClass = (status: TableStatus) => {
    switch (status) {
      case "Available":
        return "available";
      case "Occupied":
        return "occupied";
      case "Reserved":
        return "reserved";
      default:
        return "";
    }
  };

  return (
    <main className="staff-tables-page">
      <div className="staff-tables-container">

        <header className="tables-page-header">
          <div>
            <span className="tables-eyebrow">
              CAFE HOUSE / STAFF
            </span>

            <h1>Table Management</h1>

            <p>
              Monitor table availability and manage seating status.
            </p>
          </div>

          <button
            className="tables-refresh-btn"
            onClick={() => loadTables(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "refresh-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {error && (
          <div className="tables-error">
            {error}
          </div>
        )}

        <section className="tables-stat-grid">
          <div className="tables-stat-card">
            <div className="tables-stat-icon total-icon">
              <Armchair size={21} />
            </div>
            <div>
              <span>Total Tables</span>
              <strong>{statistics.total}</strong>
            </div>
          </div>

          <div className="tables-stat-card">
            <div className="tables-stat-icon available-icon">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <span>Available</span>
              <strong>{statistics.available}</strong>
            </div>
          </div>

          <div className="tables-stat-card">
            <div className="tables-stat-icon occupied-icon">
              <Users size={21} />
            </div>
            <div>
              <span>Occupied</span>
              <strong>{statistics.occupied}</strong>
            </div>
          </div>

          <div className="tables-stat-card">
            <div className="tables-stat-icon reserved-icon">
              <Clock3 size={21} />
            </div>
            <div>
              <span>Reserved</span>
              <strong>{statistics.reserved}</strong>
            </div>
          </div>
        </section>

        <section className="tables-content-card">

          <div className="tables-content-header">
            <div>
              <h2>All Café Tables</h2>
              <p>
                View and update the current seating status.
              </p>
            </div>

            <span className="tables-count">
              {filteredTables.length} Tables
            </span>
          </div>

          <div className="tables-toolbar">
            <div className="tables-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search tables..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="tables-filters">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={
                    selectedFilter === filter ? "active" : ""
                  }
                  onClick={() => setSelectedFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="tables-loading">
              <RefreshCw className="refresh-spinning" size={25} />
              <p>Loading café tables...</p>
            </div>
          ) : filteredTables.length === 0 ? (
            <div className="tables-empty">
              <Utensils size={35} />
              <h3>No Tables Found</h3>
              <p>
                No tables match your current search or filter.
              </p>
            </div>
          ) : (
            <div className="tables-grid">
              {filteredTables.map((table) => (
                <article
                  className={`table-card ${getStatusClass(table.status)}`}
                  key={table.table_id}
                >
                  <div className="table-card-top">
                    <div className="table-card-icon">
                      <Armchair size={25} />
                    </div>

                    <span
                      className={`table-status ${getStatusClass(
                        table.status
                      )}`}
                    >
                      {table.status}
                    </span>
                  </div>

                  <div className="table-card-info">
                    <span>CAFE HOUSE</span>
                    <h3>{table.table_name}</h3>
                    <p>Table seating</p>
                  </div>

                  <div className="table-card-divider" />

                  <label htmlFor={`status-${table.table_id}`}>
                    Update Status
                  </label>

                  <select
                    id={`status-${table.table_id}`}
                    value={table.status}
                    disabled={updatingTable === table.table_id}
                    onChange={(event) =>
                      handleStatusChange(
                        table.table_id,
                        event.target.value as TableStatus
                      )
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Reserved">Reserved</option>
                  </select>

                  {updatingTable === table.table_id && (
                    <span className="table-updating">
                      Updating status...
                    </span>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="tables-page-footer">
          <span>
            <CheckCircle2 size={15} />
            Connected to Cafe House database
          </span>

          <span>Staff Access · Table Management</span>
        </footer>

      </div>
    </main>
  );
}

export default StaffTablesPage;
