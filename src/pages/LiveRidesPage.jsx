import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Ban, ExternalLink, RefreshCw, X } from "lucide-react";
import LiveMap from "../components/LiveMap/LiveMap";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

function formatTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export default function LiveRidesPage() {
  const [liveData, setLiveData] = useState({ online_drivers: [], active_rides: [] });
  const [sosAlerts, setSosAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("Emergency / Admin cancellation");
  const [submitting, setSubmitting] = useState(false);

  const loadLiveMonitor = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [mapRes, sosRes] = await Promise.all([
        adminApi.getLiveMap(token),
        adminApi.getSosAlerts(token),
      ]);
      if (mapRes?.success && mapRes.data) {
        setLiveData({
          online_drivers: mapRes.data.online_drivers || [],
          active_rides: mapRes.data.active_rides || [],
        });
      } else {
        setError(mapRes?.message || "Failed to load live rides");
      }
      if (sosRes?.success && Array.isArray(sosRes.data)) {
        setSosAlerts(sosRes.data);
      }
    } catch (err) {
      setError(err.message || "Network error loading live monitor");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const kick = setTimeout(loadLiveMonitor, 0);
    const timer = setInterval(loadLiveMonitor, 15000);
    return () => {
      clearTimeout(kick);
      clearInterval(timer);
    };
  }, [loadLiveMonitor]);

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
      if (res.success) {
        setCancelTarget(null);
        await loadLiveMonitor();
      } else {
        setError(res.message || "Failed to force-cancel ride");
      }
    } catch (err) {
      setError(err.message || "Network error force-cancelling ride");
    } finally {
      setSubmitting(false);
    }
  };

  const onlineDrivers = liveData.online_drivers || [];
  const activeRides = liveData.active_rides || [];

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Live Rides &amp; SOS Dispatch Monitor</h1>
          <p>Real-time view of ongoing rides, online drivers, GPS coordinates, and SOS alerts (auto-refreshes every 15s).</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadLiveMonitor} disabled={loading}>
            <RefreshCw size={15} />
            Refresh Now
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Active / Ongoing Rides</div>
          <div className="rb-stat-value" style={{ color: "#1d4ed8" }}>{activeRides.length}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Online Drivers</div>
          <div className="rb-stat-value" style={{ color: "#047857" }}>{onlineDrivers.length}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Recent SOS Alerts</div>
          <div className="rb-stat-value" style={{ color: sosAlerts.length > 0 ? "#b91c1c" : "#0f172a" }}>
            {sosAlerts.length}
          </div>
        </div>
      </div>

      <LiveMap drivers={onlineDrivers} rides={activeRides} />

      {sosAlerts.length > 0 && (
        <div className="rb-card">
          <div
            style={{
              padding: "14px 18px",
              borderBottom: "1px solid #fecaca",
              background: "#fef2f2",
              color: "#991b1b",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <AlertTriangle size={18} />
            SOS Safety Alerts ({sosAlerts.length})
          </div>
          <div className="rb-table-wrap">
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride</th>
                  <th>Customer</th>
                  <th>Driver</th>
                  <th>Message</th>
                  <th>Location</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {sosAlerts.map((sos) => (
                  <tr key={sos.id}>
                    <td className="rb-mono" style={{ fontWeight: 700 }}>
                      {sos.ride_unique_id || `#${sos.ride_id || sos.id}`}
                    </td>
                    <td>
                      <div>{sos.customer_name || "—"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{sos.customer_phone || "—"}</div>
                    </td>
                    <td>
                      <div>{sos.driver_name || "—"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{sos.driver_phone || "—"}</div>
                    </td>
                    <td style={{ color: "#b91c1c", fontWeight: 600 }}>{sos.message || "SOS triggered"}</td>
                    <td>
                      {sos.latitude && sos.longitude ? (
                        <a
                          href={`https://www.google.com/maps?q=${sos.latitude},${sos.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#0284c7", display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                          Map <ExternalLink size={12} />
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: "#64748b" }}>{formatTime(sos.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="rb-card">
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #e2e8f0", fontWeight: 700 }}>
          Ongoing Rides ({activeRides.length})
        </div>
        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Loading live rides...</div>
          ) : activeRides.length === 0 ? (
            <div className="rb-empty">No ongoing rides at this moment.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride ID</th>
                  <th>Status</th>
                  <th>Customer</th>
                  <th>Driver &amp; Vehicle</th>
                  <th>Route</th>
                  <th>Fare</th>
                  <th>Started / Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeRides.map((r) => (
                  <tr key={r.id}>
                    <td className="rb-mono" style={{ fontWeight: 700 }}>
                      {r.ride_unique_id || `#${r.id}`}
                    </td>
                    <td>
                      <span className="rb-pill rb-pill-info">{r.ride_status}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.customer_name || "Customer"}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{r.customer_phone || "—"}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.driver_name || "Searching..."}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>
                        {r.driver_phone || "—"} {r.vehicle_number ? `• ${r.vehicle_number}` : ""}
                      </div>
                    </td>
                    <td style={{ maxWidth: 240, fontSize: 12 }}>
                      <div>{r.pickup_address || "—"}</div>
                      <div style={{ color: "#64748b" }}>→ {r.drop_address || "—"}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{Number(r.final_amount || 0).toFixed(2)}</td>
                    <td style={{ fontSize: 12, color: "#64748b" }}>{formatTime(r.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="rb-btn rb-btn-danger"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        onClick={() => {
                          setCancelTarget(r);
                          setCancelReason("Emergency / Admin cancellation");
                        }}
                      >
                        <Ban size={13} />
                        Force Cancel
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
              <h3>Force Cancel Live Ride {cancelTarget.ride_unique_id || `#${cancelTarget.id}`}</h3>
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
              <button type="button" className="rb-btn" onClick={() => setCancelTarget(null)}>
                Close
              </button>
              <button
                type="button"
                className="rb-btn rb-btn-danger"
                disabled={submitting}
                onClick={handleForceCancel}
              >
                {submitting ? "Cancelling..." : "Confirm Force Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
