import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Car,
  CheckCircle,
  Clock,
  Eye,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

function isVerifiedStatus(val) {
  if (typeof val === "boolean") return val;
  const upper = String(val || "").toUpperCase();
  return upper === "VERIFIED" || upper === "TRUE" || upper === "APPROVED";
}

function getVehicleStatusLabel(v) {
  if (v.rejection_reason && !isVerifiedStatus(v.is_verified)) return "REJECTED";
  return isVerifiedStatus(v.is_verified) ? "VERIFIED" : "PENDING";
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [previewVehicle, setPreviewVehicle] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadVehicles = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getVehicles(token, {
        search,
        type: typeFilter,
        status: statusFilter,
      });
      if (res.success && Array.isArray(res.data)) {
        setVehicles(res.data);
      } else {
        setVehicles([]);
        setError(res.message || "Failed to load vehicles");
      }
    } catch (err) {
      setError(err.message || "Network error loading vehicles");
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadVehicles, 0);
    return () => clearTimeout(t);
  }, [loadVehicles]);

  const stats = useMemo(() => {
    let verified = 0;
    let pending = 0;
    let rejected = 0;
    for (const v of vehicles) {
      const st = getVehicleStatusLabel(v);
      if (st === "VERIFIED") verified += 1;
      else if (st === "REJECTED") rejected += 1;
      else pending += 1;
    }
    return { total: vehicles.length, verified, pending, rejected };
  }, [vehicles]);

  const handleVerify = async (vehicle, status, reason = "") => {
    const token = getAdminToken();
    if (!token) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await adminApi.verifyVehicle(token, vehicle.id, status, reason);
      if (!res.success) {
        setError(res.message || "Failed to update vehicle status");
      } else {
        setRejectModal(null);
        setRejectReason("");
        if (previewVehicle?.id === vehicle.id) {
          setPreviewVehicle(null);
        }
        await loadVehicles();
      }
    } catch (err) {
      setError(err.message || "Failed to update vehicle verification");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Vehicles &amp; Fleet Verification</h1>
          <p>Review registered driver vehicles, RC books, insurance, and verification status.</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadVehicles} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Loaded Vehicles</div>
          <div className="rb-stat-value">{stats.total}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Verified</div>
          <div className="rb-stat-value" style={{ color: "#047857" }}>{stats.verified}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Pending Review</div>
          <div className="rb-stat-value" style={{ color: "#b45309" }}>{stats.pending}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Rejected</div>
          <div className="rb-stat-value" style={{ color: "#b91c1c" }}>{stats.rejected}</div>
        </div>
      </div>

      <div className="rb-card">
        <div className="rb-toolbar">
          <div className="rb-search">
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Search plate number, model, brand, or driver..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="rb-filter-group">
            <select
              className="rb-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All Vehicle Types</option>
              <option value="BIKE">Bike / Two Wheeler</option>
              <option value="AUTO">Auto</option>
              <option value="CAB">Cab / Car</option>
              <option value="SUV">SUV</option>
            </select>
            <select
              className="rb-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="VERIFIED">Verified</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Loading vehicles...</div>
          ) : vehicles.length === 0 ? (
            <div className="rb-empty">No vehicles match the selected filters.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Registration</th>
                  <th>Driver</th>
                  <th>Specs</th>
                  <th>Documents</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => {
                  const st = getVehicleStatusLabel(v);
                  const docCount = [
                    v.vehicle_image,
                    v.rc_book_image,
                    v.insurance_image,
                    v.pollution_certificate,
                  ].filter(Boolean).length;

                  return (
                    <tr key={v.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Car size={16} color="#0284c7" />
                          <div>
                            <div style={{ fontWeight: 700 }}>
                              {v.vehicle_brand || "—"} {v.vehicle_model || ""}
                            </div>
                            <div style={{ fontSize: 12, color: "#64748b" }}>
                              {v.vehicle_type || "STANDARD"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="rb-mono" style={{ fontWeight: 700 }}>
                          {v.vehicle_number || "—"}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{v.driver_name || "Unassigned"}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {v.driver_phone || `Driver #${v.driver_id}`}
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: "#475569" }}>
                        <div>Color: {v.vehicle_color || "—"}</div>
                        <div>
                          Seats: {v.seating_capacity || "—"} • Year: {v.manufacturing_year || "—"}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="rb-btn"
                          style={{ padding: "5px 10px", fontSize: 12 }}
                          onClick={() => setPreviewVehicle(v)}
                        >
                          <Eye size={13} />
                          View ({docCount})
                        </button>
                      </td>
                      <td>
                        <span
                          className={`rb-pill ${
                            st === "VERIFIED"
                              ? "rb-pill-success"
                              : st === "REJECTED"
                              ? "rb-pill-danger"
                              : "rb-pill-warning"
                          }`}
                        >
                          {st === "VERIFIED" ? (
                            <CheckCircle size={12} />
                          ) : st === "REJECTED" ? (
                            <XCircle size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {st}
                        </span>
                        {v.rejection_reason && st === "REJECTED" && (
                          <div style={{ fontSize: 11, color: "#b91c1c", marginTop: 4, maxWidth: 160 }}>
                            {v.rejection_reason}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          {st !== "VERIFIED" && (
                            <button
                              type="button"
                              className="rb-btn rb-btn-success"
                              style={{ padding: "6px 10px", fontSize: 12 }}
                              disabled={submitting}
                              onClick={() => handleVerify(v, "VERIFIED")}
                            >
                              Approve
                            </button>
                          )}
                          {st !== "REJECTED" && (
                            <button
                              type="button"
                              className="rb-btn rb-btn-danger"
                              style={{ padding: "6px 10px", fontSize: 12 }}
                              disabled={submitting}
                              onClick={() => {
                                setRejectModal(v);
                                setRejectReason(v.rejection_reason || "");
                              }}
                            >
                              Reject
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

      {previewVehicle && (
        <div className="rb-modal-backdrop" onClick={() => setPreviewVehicle(null)}>
          <div
            className="rb-modal"
            style={{ maxWidth: 720 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rb-modal-header">
              <div>
                <h3>
                  {previewVehicle.vehicle_brand} {previewVehicle.vehicle_model} (
                  {previewVehicle.vehicle_number})
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>
                  Driver: {previewVehicle.driver_name || `#${previewVehicle.driver_id}`} • KYC:{" "}
                  {previewVehicle.driver_kyc_status || "UNKNOWN"}
                </p>
              </div>
              <button
                type="button"
                className="rb-btn"
                style={{ padding: 6 }}
                onClick={() => setPreviewVehicle(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="rb-modal-body">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 14,
                }}
              >
                {[
                  { label: "Vehicle Photo", src: previewVehicle.vehicle_image },
                  { label: "RC Book", src: previewVehicle.rc_book_image },
                  { label: "Insurance", src: previewVehicle.insurance_image },
                  { label: "Pollution Certificate", src: previewVehicle.pollution_certificate },
                ].map((doc) => (
                  <div
                    key={doc.label}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: 10,
                      padding: 10,
                      background: "#f8fafc",
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
                      {doc.label}
                    </div>
                    {doc.src ? (
                      <a href={doc.src} target="_blank" rel="noreferrer">
                        <img
                          src={doc.src}
                          alt={doc.label}
                          style={{
                            width: "100%",
                            height: 150,
                            objectFit: "cover",
                            borderRadius: 8,
                            border: "1px solid #cbd5e1",
                          }}
                        />
                      </a>
                    ) : (
                      <div
                        style={{
                          height: 150,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#94a3b8",
                          fontSize: 12,
                          border: "1px dashed #cbd5e1",
                          borderRadius: 8,
                        }}
                      >
                        Not uploaded
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="rb-modal-footer">
              <button
                type="button"
                className="rb-btn"
                onClick={() => setPreviewVehicle(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="rb-btn rb-btn-danger"
                disabled={submitting}
                onClick={() => {
                  setRejectModal(previewVehicle);
                  setRejectReason(previewVehicle.rejection_reason || "");
                }}
              >
                Reject Vehicle
              </button>
              <button
                type="button"
                className="rb-btn rb-btn-success"
                disabled={submitting}
                onClick={() => handleVerify(previewVehicle, "VERIFIED")}
              >
                Approve Vehicle
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectModal && (
        <div className="rb-modal-backdrop" onClick={() => setRejectModal(null)}>
          <div className="rb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rb-modal-header">
              <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldAlert size={18} color="#dc2626" />
                Reject Vehicle {rejectModal.vehicle_number}
              </h3>
              <button
                type="button"
                className="rb-btn"
                style={{ padding: 6 }}
                onClick={() => setRejectModal(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="rb-modal-body">
              <div className="rb-form-row">
                <label>Rejection Reason (shown to driver / audit log)</label>
                <textarea
                  className="rb-input"
                  rows={3}
                  placeholder="e.g. Expired insurance document or unclear RC plate image"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>
            </div>
            <div className="rb-modal-footer">
              <button
                type="button"
                className="rb-btn"
                onClick={() => setRejectModal(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rb-btn rb-btn-danger"
                disabled={submitting || !rejectReason.trim()}
                onClick={() => handleVerify(rejectModal, "REJECTED", rejectReason.trim())}
              >
                {submitting ? "Saving..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
