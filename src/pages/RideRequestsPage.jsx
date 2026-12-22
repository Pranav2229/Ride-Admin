import { useCallback, useEffect, useState } from "react";
import { Ban, Clock, RefreshCw, Search, X } from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export default function RideRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("Admin cleared stale ride request");
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getRides(token, {
        status: "SEARCHING",
        search,
        limit: 100,
      });
      if (res.success && res.data) {
        setRequests(res.data.rides || []);
      } else {
        setRequests([]);
        setError(res.message || "Failed to load active ride requests");
      }
    } catch (err) {
      setError(err.message || "Network error loading ride requests");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const kick = setTimeout(loadRequests, 0);
    const timer = setInterval(loadRequests, 15000);
    return () => {
      clearTimeout(kick);
      clearInterval(timer);
    };
  }, [loadRequests]);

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
        cancelReason.trim() || "Cancelled by Admin"
      );
      if (!res.success) {
        setError(res.message || "Failed to cancel ride request");
      } else {
        setCancelTarget(null);
        await loadRequests();
      }
    } catch (err) {
      setError(err.message || "Network error cancelling ride request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Pending Ride Requests</h1>
          <p>Live queue of customer trips currently searching for an available driver (auto-refreshes every 15s).</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadRequests} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Searching Right Now</div>
          <div className="rb-stat-value" style={{ color: "#b45309" }}>{requests.length}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Total Estimated Fare</div>
          <div className="rb-stat-value">
            ₹{requests.reduce((acc, r) => acc + Number(r.final_amount || r.fare_amount || 0), 0).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="rb-card">
        <div className="rb-toolbar">
          <div className="rb-search">
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Search ride ID, customer name, pickup or drop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Checking live ride request queue...</div>
          ) : requests.length === 0 ? (
            <div className="rb-empty">No customers are currently waiting for driver assignment.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride ID</th>
                  <th>Customer</th>
                  <th>Pickup &amp; Drop</th>
                  <th>Vehicle</th>
                  <th>Fare / Payment</th>
                  <th>Requested At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td className="rb-mono" style={{ fontWeight: 700 }}>
                      {r.ride_unique_id || `#${r.id}`}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.customer_name || "Customer"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{r.customer_phone || "—"}</div>
                    </td>
                    <td style={{ maxWidth: 280 }}>
                      <div style={{ fontSize: 12 }}>
                        <strong>From:</strong> {r.pickup_address || "—"}
                      </div>
                      <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                        <strong>To:</strong> {r.drop_address || "—"}
                      </div>
                    </td>
                    <td>{r.vehicle_type || "STANDARD"}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>
                        ₹{Number(r.final_amount || r.fare_amount || 0).toFixed(2)}
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>
                        {r.payment_method || "CASH"}
                      </div>
                    </td>
                    <td>
                      <span className="rb-pill rb-pill-warning">
                        <Clock size={12} />
                        {formatTime(r.created_at)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="rb-btn rb-btn-danger"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        onClick={() => {
                          setCancelTarget(r);
                          setCancelReason("Admin cleared stale ride request");
                        }}
                      >
                        <Ban size={13} />
                        Cancel Request
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {cancelTarget && (
        <div className="rb-modal-backdrop" onClick={() => setCancelTarget(null)}>
          <div className="rb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rb-modal-header">
              <h3>Force Cancel Request {cancelTarget.ride_unique_id || `#${cancelTarget.id}`}</h3>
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
                <label>Cancellation Reason</label>
                <textarea
                  className="rb-input"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
            </div>
            <div className="rb-modal-footer">
              <button
                type="button"
                className="rb-btn"
                onClick={() => setCancelTarget(null)}
              >
                Close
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
