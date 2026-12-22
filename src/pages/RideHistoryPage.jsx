import { useCallback, useEffect, useState } from "react";
import { Download, Eye, RefreshCw, Search, X } from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export default function RideHistoryPage() {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("COMPLETED");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getRides(token, {
        status: statusFilter,
        search,
        from: fromDate,
        to: toDate,
        limit: 150,
      });
      if (res.success && res.data) {
        setRides(res.data.rides || []);
      } else {
        setRides([]);
        setError(res.message || "Failed to load ride history");
      }
    } catch (err) {
      setError(err.message || "Network error loading ride history");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, fromDate, toDate]);

  useEffect(() => {
    const t = setTimeout(loadHistory, 0);
    return () => clearTimeout(t);
  }, [loadHistory]);

  const openDetail = async (rideId) => {
    const token = getAdminToken();
    if (!token) return;
    setDetailLoading(true);
    try {
      const res = await adminApi.getRideDetail(token, rideId);
      if (res.success) {
        setDetail(res.data);
      } else {
        setError(res.message || "Could not load ride detail");
      }
    } catch (err) {
      setError(err.message || "Failed to load ride detail");
    } finally {
      setDetailLoading(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      "Ride ID",
      "Status",
      "Customer",
      "Driver",
      "Pickup",
      "Drop",
      "Fare",
      "Commission",
      "Driver Net",
      "Payment Method",
      "Payment Status",
      "Created At",
    ];
    const rows = rides.map((r) => [
      r.ride_unique_id || r.id,
      r.ride_status,
      r.customer_name || "",
      r.driver_name || "",
      (r.pickup_address || "").replaceAll('"', '""'),
      (r.drop_address || "").replaceAll('"', '""'),
      Number(r.final_amount || 0).toFixed(2),
      Number(r.commission_amount || 0).toFixed(2),
      Number(r.net_amount || 0).toFixed(2),
      r.payment_method || "",
      r.payment_status || "",
      r.created_at || "",
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell)}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ride-history-${statusFilter.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalAmount = rides.reduce((sum, r) => sum + Number(r.final_amount || 0), 0);
  const totalCommission = rides.reduce((sum, r) => sum + Number(r.commission_amount || 0), 0);

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Ride History Archive</h1>
          <p>Completed and cancelled ride logs with fare split, customer rating, and chat transcripts.</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={exportCsv} disabled={rides.length === 0}>
            <Download size={15} />
            Export CSV
          </button>
          <button type="button" className="rb-btn" onClick={loadHistory} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Matching Rides</div>
          <div className="rb-stat-value">{rides.length}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Gross Fare Value</div>
          <div className="rb-stat-value">₹{totalAmount.toFixed(2)}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Platform Commission</div>
          <div className="rb-stat-value" style={{ color: "#047857" }}>₹{totalCommission.toFixed(2)}</div>
        </div>
      </div>

      <div className="rb-card">
        <div className="rb-toolbar">
          <div className="rb-search">
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Search ride ID, customer, driver, or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="rb-filter-group">
            <select
              className="rb-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="COMPLETED">Completed Rides</option>
              <option value="CANCELLED">Cancelled Rides</option>
              <option value="ALL">All Statuses</option>
            </select>
            <input
              type="date"
              className="rb-input"
              style={{ width: 150 }}
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              title="From date"
            />
            <input
              type="date"
              className="rb-input"
              style={{ width: 150 }}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              title="To date"
            />
          </div>
        </div>

        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Loading ride archive...</div>
          ) : rides.length === 0 ? (
            <div className="rb-empty">No rides found for this filter.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride ID</th>
                  <th>Customer / Driver</th>
                  <th>Route</th>
                  <th>Fare Split</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((r) => (
                  <tr key={r.id}>
                    <td className="rb-mono" style={{ fontWeight: 700 }}>
                      {r.ride_unique_id || `#${r.id}`}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.customer_name || "Customer"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        Driver: {r.driver_name || "Unassigned"}
                      </div>
                    </td>
                    <td style={{ maxWidth: 250, fontSize: 12 }}>
                      <div>{r.pickup_address || "—"}</div>
                      <div style={{ color: "#64748b", marginTop: 2 }}>→ {r.drop_address || "—"}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      <div style={{ fontWeight: 700 }}>₹{Number(r.final_amount || 0).toFixed(2)}</div>
                      <div style={{ color: "#64748b" }}>
                        Comm: ₹{Number(r.commission_amount || 0).toFixed(2)} • Net: ₹
                        {Number(r.net_amount || 0).toFixed(2)}
                      </div>
                    </td>
                    <td>
                      <div>{r.payment_method || "CASH"}</div>
                      <span
                        className={`rb-pill ${
                          r.payment_status === "PAID" || r.payment_status === "COMPLETED"
                            ? "rb-pill-success"
                            : "rb-pill-warning"
                        }`}
                      >
                        {r.payment_status || "PENDING"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`rb-pill ${
                          r.ride_status === "COMPLETED"
                            ? "rb-pill-success"
                            : r.ride_status === "CANCELLED"
                            ? "rb-pill-danger"
                            : "rb-pill-info"
                        }`}
                      >
                        {r.ride_status}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, color: "#64748b" }}>{formatDate(r.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="rb-btn"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        onClick={() => openDetail(r.id)}
                        disabled={detailLoading}
                      >
                        <Eye size={13} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {detail && detail.ride && (
        <div className="rb-modal-backdrop" onClick={() => setDetail(null)}>
          <div
            className="rb-modal"
            style={{ maxWidth: 680 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rb-modal-header">
              <h3>Ride {detail.ride.ride_unique_id || `#${detail.ride.id}`}</h3>
              <button
                type="button"
                className="rb-btn"
                style={{ padding: 6 }}
                onClick={() => setDetail(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="rb-modal-body" style={{ fontSize: 13 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <strong>Customer:</strong> {detail.ride.customer_name || "—"} ({detail.ride.customer_phone || "—"})
                </div>
                <div>
                  <strong>Driver:</strong> {detail.ride.driver_name || "Unassigned"} ({detail.ride.driver_phone || "—"})
                </div>
                <div>
                  <strong>Pickup:</strong> {detail.ride.pickup_address || "—"}
                </div>
                <div>
                  <strong>Drop:</strong> {detail.ride.drop_address || "—"}
                </div>
                <div>
                  <strong>Final Fare:</strong> ₹{Number(detail.ride.final_amount || 0).toFixed(2)}
                </div>
                <div>
                  <strong>Payment:</strong> {detail.ride.payment_method || "CASH"} ({detail.ride.payment_status || "PENDING"})
                </div>
              </div>

              {detail.ride.cancel_reason && (
                <div className="rb-notice rb-notice-error" style={{ marginBottom: 12 }}>
                  Cancelled ({detail.ride.cancelled_by || "Unknown"}): {detail.ride.cancel_reason}
                </div>
              )}

              {detail.review && (
                <div
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    marginBottom: 12,
                  }}
                >
                  <strong>Customer Rating:</strong> {detail.review.rating}/5{" "}
                  {detail.review.review ? `— "${detail.review.review}"` : ""}
                </div>
              )}

              <div>
                <strong>Ride Chat Messages ({(detail.messages || []).length})</strong>
                {(!detail.messages || detail.messages.length === 0) ? (
                  <p style={{ color: "#64748b", marginTop: 6 }}>No chat messages exchanged during this ride.</p>
                ) : (
                  <div
                    style={{
                      marginTop: 8,
                      maxHeight: 200,
                      overflowY: "auto",
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      padding: 10,
                      background: "#f8fafc",
                    }}
                  >
                    {detail.messages.map((m) => (
                      <div key={m.id} style={{ marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: 11, color: "#0284c7" }}>
                          [{m.sender_type}]
                        </span>{" "}
                        <span>{m.message}</span>
                        <span style={{ fontSize: 11, color: "#94a3b8", marginLeft: 8 }}>
                          {formatDate(m.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="rb-modal-footer">
              <button type="button" className="rb-btn" onClick={() => setDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
