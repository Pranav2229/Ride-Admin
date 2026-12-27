import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Ban, Eye, RefreshCw, Search, X } from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

function statusPillClass(status) {
  const s = String(status || "").toUpperCase();
  if (s === "COMPLETED") return "rb-pill-success";
  if (s === "CANCELLED") return "rb-pill-danger";
  if (s === "SEARCHING") return "rb-pill-warning";
  return "rb-pill-info";
}

export default function TripManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") || "";

  const [rides, setRides] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    searching: 0,
    ongoing: 0,
    completed: 0,
    cancelled: 0,
    completed_revenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentMethod, setPaymentMethod] = useState("ALL");
  const [detail, setDetail] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("Cancelled by Admin Operations");
  const [submitting, setSubmitting] = useState(false);

  const loadTrips = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getRides(token, {
        status: statusFilter,
        payment_method: paymentMethod,
        search,
        limit: 120,
      });
      if (res.success && res.data) {
        setRides(res.data.rides || []);
        if (res.data.summary) setSummary(res.data.summary);
      } else {
        setRides([]);
        setError(res.message || "Failed to load trips");
      }
    } catch (err) {
      setError(err.message || "Network error loading trips");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, paymentMethod, search]);

  useEffect(() => {
    const t = setTimeout(loadTrips, 0);
    return () => clearTimeout(t);
  }, [loadTrips]);

  const handleSearchChange = (val) => {
    if (val) {
      setSearchParams({ q: val }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const openDetail = async (rideId) => {
    const token = getAdminToken();
    if (!token) return;
    setError("");
    try {
      const res = await adminApi.getRideDetail(token, rideId);
      if (res.success) {
        setDetail(res.data);
      } else {
        setError(res.message || "Failed to load ride detail");
      }
    } catch (err) {
      setError(err.message || "Failed to load ride detail");
    }
  };

  const handleForceCancel = async () => {
    if (!cancelTarget) return;
    const token = getAdminToken();
    if (!token) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await adminApi.forceCancelRide(
        token,
        cancelTarget.id,
        cancelReason.trim() || "Cancelled by Admin Operations"
      );
      if (!res.success) {
        setError(res.message || "Failed to force-cancel ride");
      } else {
        setCancelTarget(null);
        setDetail(null);
        await loadTrips();
      }
    } catch (err) {
      setError(err.message || "Network error force-cancelling ride");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Trip Management</h1>
          <p>Unified trip ledger across all statuses with full fare breakdown, chat inspection, and force-cancel.</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadTrips} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Total Rides</div>
          <div className="rb-stat-value">{summary.total || 0}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Active / Ongoing</div>
          <div className="rb-stat-value" style={{ color: "#1d4ed8" }}>
            {(Number(summary.searching || 0) + Number(summary.ongoing || 0))}
          </div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Completed</div>
          <div className="rb-stat-value" style={{ color: "#047857" }}>{summary.completed || 0}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Completed Revenue</div>
          <div className="rb-stat-value">₹{Number(summary.completed_revenue || 0).toFixed(2)}</div>
        </div>
      </div>

      <div className="rb-card">
        <div className="rb-toolbar">
          <div className="rb-search">
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Search ride ID, customer, driver, pickup or drop..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <div className="rb-filter-group">
            <select
              className="rb-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="SEARCHING">Searching</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="ARRIVED">Arrived</option>
              <option value="STARTED">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <select
              className="rb-select"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="ALL">All Payments</option>
              <option value="CASH">Cash</option>
              <option value="ONLINE">Online / Razorpay</option>
              <option value="WALLET">Wallet</option>
            </select>
          </div>
        </div>

        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Loading trips...</div>
          ) : rides.length === 0 ? (
            <div className="rb-empty">No rides found matching the filters.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride ID</th>
                  <th>Customer</th>
                  <th>Driver &amp; Vehicle</th>
                  <th>Route</th>
                  <th>Fare &amp; Payment</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((r) => {
                  const canCancel = !["COMPLETED", "CANCELLED"].includes(
                    String(r.ride_status || "").toUpperCase()
                  );
                  return (
                    <tr key={r.id}>
                      <td className="rb-mono" style={{ fontWeight: 700 }}>
                        {r.ride_unique_id || `#${r.id}`}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.customer_name || "Customer"}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{r.customer_phone || "—"}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{r.driver_name || "Unassigned"}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {r.vehicle_number || r.vehicle_type || "—"}
                        </div>
                      </td>
                      <td style={{ maxWidth: 230, fontSize: 12 }}>
                        <div>{r.pickup_address || "—"}</div>
                        <div style={{ color: "#64748b", marginTop: 2 }}>→ {r.drop_address || "—"}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>
                          ₹{Number(r.final_amount || r.fare_amount || 0).toFixed(2)}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          {r.payment_method || "CASH"} • {r.payment_status || "PENDING"}
                        </div>
                      </td>
                      <td>
                        <span className={`rb-pill ${statusPillClass(r.ride_status)}`}>
                          {r.ride_status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "#64748b" }}>{formatDate(r.created_at)}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="rb-btn"
                            style={{ padding: "6px 10px", fontSize: 12 }}
                            onClick={() => openDetail(r.id)}
                          >
                            <Eye size={13} />
                            View
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              className="rb-btn rb-btn-danger"
                              style={{ padding: "6px 10px", fontSize: 12 }}
                              onClick={() => {
                                setCancelTarget(r);
                                setCancelReason("Cancelled by Admin Operations");
                              }}
                            >
                              <Ban size={13} />
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {detail && detail.ride && (
        <div className="rb-modal-backdrop" onClick={() => setDetail(null)}>
          <div
            className="rb-modal"
            style={{ maxWidth: 700 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rb-modal-header">
              <h3>Trip Details • {detail.ride.ride_unique_id || `#${detail.ride.id}`}</h3>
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                <div><strong>Status:</strong> {detail.ride.ride_status}</div>
                <div><strong>Created:</strong> {formatDate(detail.ride.created_at)}</div>
                <div><strong>Customer:</strong> {detail.ride.customer_name || "—"} ({detail.ride.customer_phone || "—"})</div>
                <div><strong>Driver:</strong> {detail.ride.driver_name || "Unassigned"} ({detail.ride.driver_phone || "—"})</div>
                <div><strong>Pickup:</strong> {detail.ride.pickup_address || "—"}</div>
                <div><strong>Drop:</strong> {detail.ride.drop_address || "—"}</div>
                <div><strong>Distance:</strong> {detail.ride.distance || 0} km</div>
                <div><strong>Vehicle:</strong> {detail.ride.vehicle_type || "—"} ({detail.ride.vehicle_number || "—"})</div>
                <div><strong>Gross Fare:</strong> ₹{Number(detail.ride.final_amount || 0).toFixed(2)}</div>
                <div>
                  <strong>Split:</strong> Comm ₹{Number(detail.ride.commission_amount || 0).toFixed(2)} / Driver ₹
                  {Number(detail.ride.net_amount || 0).toFixed(2)}
                </div>
                <div><strong>Payment:</strong> {detail.ride.payment_method || "CASH"} ({detail.ride.payment_status || "PENDING"})</div>
                <div><strong>Discount / Tax:</strong> ₹{Number(detail.ride.discount_amount || 0).toFixed(2)} / ₹{Number(detail.ride.tax_amount || 0).toFixed(2)}</div>
                {detail.ride.pricing_mode && (
                  <div>
                    <strong>Pricing Mode:</strong>{" "}
                    {detail.ride.pricing_mode === "KOHIMA_CHECKPOINT"
                      ? "Kohima Checkpoints (Local)"
                      : "Outside Nagaland (Distance + 15%)"}
                  </div>
                )}
              </div>

              {(detail.ride.payment_failure_reason || detail.ride.payment_failure_note) && (
                <div className="rb-notice rb-notice-error" style={{ marginBottom: 10 }}>
                  <strong>Payment Issue:</strong>{" "}
                  {detail.ride.payment_failure_reason || "Unpaid / Pending"}
                  {detail.ride.payment_failure_note
                    ? ` — ${detail.ride.payment_failure_note}`
                    : ""}
                </div>
              )}

              {detail.review && (
                <div
                  style={{
                    padding: 10,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                    marginBottom: 12,
                  }}
                >
                  <strong>Review:</strong> {detail.review.rating}/5 {detail.review.review || ""}
                </div>
              )}

              <div>
                <strong>Chat Transcript ({(detail.messages || []).length})</strong>
                {(!detail.messages || detail.messages.length === 0) ? (
                  <p style={{ color: "#64748b", marginTop: 6 }}>No messages found for this ride.</p>
                ) : (
                  <div
                    style={{
                      marginTop: 8,
                      maxHeight: 180,
                      overflowY: "auto",
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: 8,
                      padding: 10,
                    }}
                  >
                    {detail.messages.map((m) => (
                      <div key={m.id} style={{ marginBottom: 6 }}>
                        <strong style={{ color: "#0284c7", fontSize: 11 }}>[{m.sender_type}]</strong>{" "}
                        {m.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="rb-modal-footer">
              {!["COMPLETED", "CANCELLED"].includes(String(detail.ride.ride_status || "").toUpperCase()) && (
                <button
                  type="button"
                  className="rb-btn rb-btn-danger"
                  onClick={() => setCancelTarget(detail.ride)}
                >
                  <Ban size={14} />
                  Force Cancel Ride
                </button>
              )}
              <button type="button" className="rb-btn" onClick={() => setDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelTarget && (
        <div className="rb-modal-backdrop" onClick={() => setCancelTarget(null)}>
          <div className="rb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rb-modal-header">
              <h3>Force Cancel {cancelTarget.ride_unique_id || `#${cancelTarget.id}`}</h3>
              <button
                type="button"
                className="rb-btn"
                style={{ padding: 6 }}
                onClick={() => setCancelTarget(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="rb-modal-body">
              <div className="rb-form-row">
                <label>Reason</label>
                <textarea
                  className="rb-input"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
            </div>
            <div className="rb-modal-footer">
              <button type="button" className="rb-btn" onClick={() => setCancelTarget(null)}>
                Back
              </button>
              <button
                type="button"
                className="rb-btn rb-btn-danger"
                disabled={submitting}
                onClick={handleForceCancel}
              >
                {submitting ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
