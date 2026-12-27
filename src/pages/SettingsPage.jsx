import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Save, ShieldCheck } from "lucide-react";
import { adminApi, getAdminProfile, getAdminToken, isSuperAdmin } from "../services/api";
import "../styles/AdminSharedPages.css";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState(() => getAdminProfile() || {});
  const [fareRules, setFareRules] = useState([]);
  const [commissionRules, setCommissionRules] = useState([]);
  const [commissionMigrationNeeded, setCommissionMigrationNeeded] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingRuleId, setSavingRuleId] = useState(null);
  const [savingCommId, setSavingCommId] = useState(null);

  const superAdmin = isSuperAdmin() || String(profile?.role || "").toUpperCase() === "SUPER_ADMIN";

  const loadSettingsData = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const profileRes = await adminApi.getProfile(token);
      let loadedSuperAdmin = isSuperAdmin();
      if (profileRes?.success && profileRes.data) {
        setProfile(profileRes.data);
        loadedSuperAdmin =
          String(profileRes.data.role || "").toUpperCase() === "SUPER_ADMIN";
      }

      if (loadedSuperAdmin) {
        const [rulesRes, commRes, logsRes] = await Promise.all([
          adminApi.getFareRules(token),
          adminApi.getCommissionRules(token),
          adminApi.getAuditLogs(token, 50),
        ]);
        if (rulesRes?.success && Array.isArray(rulesRes.data)) {
          setFareRules(rulesRes.data);
        }
        if (commRes?.success && Array.isArray(commRes.data)) {
          setCommissionRules(commRes.data);
          setCommissionMigrationNeeded(Boolean(commRes.needs_migration));
        }
        if (logsRes?.success && Array.isArray(logsRes.data)) {
          setAuditLogs(logsRes.data);
        }
      }
    } catch (err) {
      setError(err.message || "Failed to load admin settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(loadSettingsData, 0);
    return () => clearTimeout(t);
  }, [loadSettingsData]);

  const handleRuleChange = (id, field, value) => {
    setFareRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, [field]: value } : rule))
    );
  };

  const handleSaveRule = async (rule) => {
    const token = getAdminToken();
    if (!token) return;
    setSavingRuleId(rule.id);
    setMessage("");
    setError("");
    try {
      const res = await adminApi.updateFareRule(token, rule.id, {
        base_fare: Number(rule.base_fare),
        per_km_rate: Number(rule.per_km_rate),
        per_min_rate: Number(rule.per_min_rate),
        min_fare: Number(rule.min_fare),
        surge_multiplier: Number(rule.surge_multiplier),
        night_multiplier: Number(rule.night_multiplier),
        is_active: Boolean(rule.is_active),
      });
      if (res.success) {
        setMessage(`Updated fare rule for ${rule.display_name || rule.vehicle_type}.`);
        await loadSettingsData();
      } else {
        setError(res.message || "Failed to save fare rule");
      }
    } catch (err) {
      setError(err.message || "Network error saving fare rule");
    } finally {
      setSavingRuleId(null);
    }
  };

  const handleCommissionChange = (id, field, value) => {
    setCommissionRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, [field]: value } : rule))
    );
  };

  const handleSaveCommissionRule = async (rule) => {
    const token = getAdminToken();
    if (!token) return;
    setSavingCommId(rule.id);
    setMessage("");
    setError("");
    try {
      const res = await adminApi.updateCommissionRule(token, rule.id, {
        rate_percent: Number(rule.rate_percent),
        min_commission: Number(rule.min_commission || 0),
        max_commission:
          rule.max_commission === "" || rule.max_commission === null || rule.max_commission === undefined
            ? null
            : Number(rule.max_commission),
        rounding_mode: rule.rounding_mode || "ROUND",
        is_active: Boolean(rule.is_active),
      });
      if (res.success) {
        setMessage(`Updated commission rule for ${rule.region_name || rule.region_code}.`);
        await loadSettingsData();
      } else {
        setError(res.message || "Failed to save commission rule");
      }
    } catch (err) {
      setError(err.message || "Network error saving commission rule");
    } finally {
      setSavingCommId(null);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (passwords.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }
    const token = getAdminToken();
    if (!token) return;
    try {
      const res = await adminApi.changePassword(token, {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      if (res.success) {
        setMessage(res.message || "Password updated successfully.");
        setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setError(res.message || "Failed to change password");
      }
    } catch (err) {
      setError(err.message || "Network error updating password");
    }
  };

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Admin Settings &amp; Configuration</h1>
          <p>Manage admin credentials, live fare rules, and platform audit logs.</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadSettingsData} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}
      {message && <div className="rb-notice rb-notice-success">{message}</div>}

      <div className="rb-tabs">
        <button
          type="button"
          className={`rb-tab ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          Profile &amp; Security
        </button>
        {superAdmin && (
          <>
            <button
              type="button"
              className={`rb-tab ${activeTab === "fares" ? "active" : ""}`}
              onClick={() => setActiveTab("fares")}
            >
              Fare Rules ({fareRules.length})
            </button>
            <button
              type="button"
              className={`rb-tab ${activeTab === "commission" ? "active" : ""}`}
              onClick={() => setActiveTab("commission")}
            >
              Commission Rules ({commissionRules.length})
            </button>
            <button
              type="button"
              className={`rb-tab ${activeTab === "audit" ? "active" : ""}`}
              onClick={() => setActiveTab("audit")}
            >
              Audit Logs ({auditLogs.length})
            </button>
          </>
        )}
      </div>

      {(activeTab === "profile" || !superAdmin) && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 16,
          }}
        >
          <div className="rb-card" style={{ padding: 20 }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <ShieldCheck size={18} color="#0284c7" />
              Signed-In Admin Profile
            </h3>
            <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
              <div><strong>Name:</strong> {profile.full_name || profile.name || "Admin"}</div>
              <div><strong>Email:</strong> {profile.email || "—"}</div>
              <div><strong>Role:</strong> {profile.role || "ADMIN"}</div>
              <div><strong>Phone:</strong> {profile.phone || "—"}</div>
              <div><strong>Last Login:</strong> {formatDate(profile.last_login_at)}</div>
            </div>
          </div>

          <div className="rb-card" style={{ padding: 20 }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 16 }}>Change Admin Password</h3>
            <form onSubmit={handleChangePassword}>
              <div className="rb-form-row">
                <label>Current Password</label>
                <input
                  type="password"
                  className="rb-input"
                  required
                  value={passwords.currentPassword}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                />
              </div>
              <div className="rb-form-row">
                <label>New Password</label>
                <input
                  type="password"
                  className="rb-input"
                  required
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, newPassword: e.target.value }))
                  }
                />
              </div>
              <div className="rb-form-row">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  className="rb-input"
                  required
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                />
              </div>
              <button type="submit" className="rb-btn rb-btn-primary">
                <Save size={15} />
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {superAdmin && activeTab === "fares" && (
        <div className="rb-card">
          <div style={{ padding: "12px 18px", borderBottom: "1px solid #e2e8f0", fontSize: 13, color: "#475569", background: "#f8fafc" }}>
            Distance-based rates used for rides <strong>outside Nagaland / Kohima</strong> (<code>DISTANCE_FALLBACK</code>). Kohima local rides use checkpoint fares.
          </div>
          <div className="rb-table-wrap">
            {fareRules.length === 0 ? (
              <div className="rb-empty">No fare rules configured in database.</div>
            ) : (
              <table className="rb-table">
                <thead>
                  <tr>
                    <th>Vehicle Type</th>
                    <th>Base Fare (₹)</th>
                    <th>Per KM (₹)</th>
                    <th>Per Min (₹)</th>
                    <th>Min Fare (₹)</th>
                    <th>Surge ×</th>
                    <th>Night ×</th>
                    <th>Active</th>
                    <th>Save</th>
                  </tr>
                </thead>
                <tbody>
                  {fareRules.map((rule) => (
                    <tr key={rule.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{rule.display_name || rule.vehicle_type}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{rule.vehicle_type}</div>
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.5"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.base_fare ?? 0}
                          onChange={(e) => handleRuleChange(rule.id, "base_fare", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.5"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.per_km_rate ?? 0}
                          onChange={(e) => handleRuleChange(rule.id, "per_km_rate", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.5"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.per_min_rate ?? 0}
                          onChange={(e) => handleRuleChange(rule.id, "per_min_rate", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.5"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.min_fare ?? 0}
                          onChange={(e) => handleRuleChange(rule.id, "min_fare", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.1"
                          className="rb-input"
                          style={{ width: 70 }}
                          value={rule.surge_multiplier ?? 1}
                          onChange={(e) =>
                            handleRuleChange(rule.id, "surge_multiplier", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.1"
                          className="rb-input"
                          style={{ width: 70 }}
                          value={rule.night_multiplier ?? 1}
                          onChange={(e) =>
                            handleRuleChange(rule.id, "night_multiplier", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={Boolean(rule.is_active)}
                          onChange={(e) => handleRuleChange(rule.id, "is_active", e.target.checked)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="rb-btn rb-btn-primary"
                          style={{ padding: "6px 12px", fontSize: 12 }}
                          disabled={savingRuleId === rule.id}
                          onClick={() => handleSaveRule(rule)}
                        >
                          <Save size={13} />
                          {savingRuleId === rule.id ? "Saving..." : "Save"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {superAdmin && activeTab === "commission" && (
        <div className="rb-card">
          <div style={{ padding: "12px 18px", borderBottom: "1px solid #e2e8f0", fontSize: 13, color: "#475569", background: "#f8fafc" }}>
            BuddyRide platform commission rules applied on top of driver fare. Leave <strong>Max Fee</strong> blank for uncapped percentage (recommended for Outside Nagaland).
          </div>
          {commissionMigrationNeeded && (
            <div className="rb-notice rb-notice-error" style={{ margin: 14 }}>
              Database table <code>public.commission_rules</code> is not created yet. Showing default rules — run the provided SQL script to persist edits.
            </div>
          )}
          <div className="rb-table-wrap">
            {commissionRules.length === 0 ? (
              <div className="rb-empty">No commission rules configured in database.</div>
            ) : (
              <table className="rb-table">
                <thead>
                  <tr>
                    <th>Region / Mode</th>
                    <th>Rate (%)</th>
                    <th>Min Fee (₹)</th>
                    <th>Max Fee (₹)</th>
                    <th>Rounding</th>
                    <th>Active</th>
                    <th>Save</th>
                  </tr>
                </thead>
                <tbody>
                  {commissionRules.map((rule) => (
                    <tr key={rule.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{rule.region_name || rule.region_code}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{rule.pricing_mode}</div>
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max="100"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.rate_percent ?? 15}
                          onChange={(e) => handleCommissionChange(rule.id, "rate_percent", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          className="rb-input"
                          style={{ width: 80 }}
                          value={rule.min_commission ?? 0}
                          onChange={(e) => handleCommissionChange(rule.id, "min_commission", e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          placeholder="No cap"
                          className="rb-input"
                          style={{ width: 90 }}
                          value={rule.max_commission ?? ""}
                          onChange={(e) => handleCommissionChange(rule.id, "max_commission", e.target.value)}
                        />
                      </td>
                      <td>
                        <select
                          className="rb-input"
                          style={{ width: 100 }}
                          value={rule.rounding_mode || "ROUND"}
                          onChange={(e) => handleCommissionChange(rule.id, "rounding_mode", e.target.value)}
                        >
                          <option value="FLOOR">FLOOR</option>
                          <option value="ROUND">ROUND</option>
                          <option value="CEIL">CEIL</option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={Boolean(rule.is_active)}
                          onChange={(e) => handleCommissionChange(rule.id, "is_active", e.target.checked)}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="rb-btn rb-btn-primary"
                          style={{ padding: "6px 12px", fontSize: 12 }}
                          disabled={savingCommId === rule.id || rule._readonly_fallback}
                          onClick={() => handleSaveCommissionRule(rule)}
                        >
                          <Save size={13} />
                          {savingCommId === rule.id ? "Saving..." : "Save"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {superAdmin && activeTab === "audit" && (
        <div className="rb-card">
          <div className="rb-table-wrap">
            {auditLogs.length === 0 ? (
              <div className="rb-empty">No admin audit logs recorded yet.</div>
            ) : (
              <table className="rb-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Admin</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ fontSize: 12, color: "#64748b" }}>
                        {formatDate(log.created_at)}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{log.admin_name || "Admin"}</div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>{log.admin_email || ""}</div>
                      </td>
                      <td>
                        <span className="rb-pill rb-pill-info">{log.action}</span>
                      </td>
                      <td className="rb-mono" style={{ fontSize: 12 }}>
                        {log.target_type || "—"} #{log.target_id || "—"}
                      </td>
                      <td style={{ fontSize: 12, color: "#475569", maxWidth: 320 }}>
                        {typeof log.details === "object"
                          ? JSON.stringify(log.details)
                          : log.details || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
