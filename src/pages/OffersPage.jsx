import { useCallback, useEffect, useState } from "react";
import { TicketPercent, Plus, RefreshCw, Power, X } from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

export default function OffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: "",
    title: "",
    description: "",
    discount_type: "PERCENT",
    discount_value: "20",
    max_discount: "100",
    min_ride_amount: "50",
    max_uses: "500",
    max_uses_per_user: "1",
    valid_until: "",
  });

  const loadOffers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getOffers(getAdminToken());
      if (res?.success) setOffers(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load offers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(loadOffers, 0);
    return () => clearTimeout(t);
  }, [loadOffers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await adminApi.createOffer(getAdminToken(), form);
      if (res?.success) {
        setNotice(`Promo code ${res.data.code} created.`);
        setCreateOpen(false);
        setForm({
          code: "",
          title: "",
          description: "",
          discount_type: "PERCENT",
          discount_value: "20",
          max_discount: "100",
          min_ride_amount: "50",
          max_uses: "500",
          max_uses_per_user: "1",
          valid_until: "",
        });
        await loadOffers();
      }
    } catch (err) {
      setError(err.message || "Failed to create promo code");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await adminApi.toggleOffer(getAdminToken(), id);
      if (res?.success) {
        setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, is_active: res.data.is_active } : o)));
      }
    } catch (err) {
      setError(err.message || "Failed to toggle offer");
    }
  };

  return (
    <div className="rb-page">
      <header className="rb-header">
        <div>
          <span className="rb-eyebrow">PROMOTIONS & DISCOUNTS</span>
          <h1>Offers & Promo Codes</h1>
          <p>Create discount codes and monitor coupon redemptions.</p>
        </div>
        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadOffers} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="rb-btn rb-btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> New Promo Code
          </button>
        </div>
      </header>

      <section className="rb-card">
        {notice && (
          <div className="rb-notice rb-notice-success">
            <span>{notice}</span>
            <button type="button" className="rb-btn rb-btn-sm" onClick={() => setNotice("")}><X size={14} /></button>
          </div>
        )}
        {error && (
          <div className="rb-notice rb-notice-error">
            <span>{error}</span>
            <button type="button" className="rb-btn rb-btn-sm" onClick={() => setError("")}><X size={14} /></button>
          </div>
        )}

        <div className="rb-table-wrap">
          <table className="rb-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title & Description</th>
                <th>Discount</th>
                <th>Min Ride</th>
                <th>Usage</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="rb-empty">Loading offers...</td></tr>
              ) : offers.length === 0 ? (
                <tr><td colSpan={7} className="rb-empty">No promo codes found.</td></tr>
              ) : (
                offers.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <span className="rb-pill rb-pill-yellow">
                        <TicketPercent size={12} /> {o.code}
                      </span>
                    </td>
                    <td>
                      <strong>{o.title}</strong>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{o.description}</div>
                    </td>
                    <td>
                      {o.discount_type === "PERCENT"
                        ? `${o.discount_value}% (up to ₹${o.max_discount})`
                        : `₹${o.discount_value} flat`}
                    </td>
                    <td>₹{o.min_ride_amount || 0}</td>
                    <td>{o.total_redemptions ?? o.current_uses ?? 0} / {o.max_uses ?? "∞"}</td>
                    <td>
                      <span className={`rb-pill ${o.is_active ? "rb-pill-green" : "rb-pill-gray"}`}>
                        {o.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`rb-btn rb-btn-sm ${o.is_active ? "rb-btn-danger" : "rb-btn-success"}`}
                        onClick={() => handleToggle(o.id)}
                      >
                        <Power size={13} /> {o.is_active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {createOpen && (
        <div className="rb-modal-backdrop" onClick={() => setCreateOpen(false)}>
          <form className="rb-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreate}>
            <div className="rb-modal-head">
              <h3>Create Promo Offer</h3>
              <button type="button" className="rb-btn rb-btn-sm" onClick={() => setCreateOpen(false)}><X size={15} /></button>
            </div>
            <div className="rb-form-group">
              <label>Promo Code</label>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. KOHIMA25" />
            </div>
            <div className="rb-form-group">
              <label>Title</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. 25% OFF Kohima Rides" />
            </div>
            <div className="rb-form-group">
              <label>Description</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Valid on rides above ₹50" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="rb-form-group">
                <label>Discount Type</label>
                <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })}>
                  <option value="PERCENT">Percent (%)</option>
                  <option value="FLAT">Flat (₹)</option>
                </select>
              </div>
              <div className="rb-form-group">
                <label>Discount Value</label>
                <input type="number" required value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} />
              </div>
              <div className="rb-form-group">
                <label>Max Discount (₹)</label>
                <input type="number" value={form.max_discount} onChange={(e) => setForm({ ...form, max_discount: e.target.value })} />
              </div>
              <div className="rb-form-group">
                <label>Min Ride Amount (₹)</label>
                <input type="number" value={form.min_ride_amount} onChange={(e) => setForm({ ...form, min_ride_amount: e.target.value })} />
              </div>
            </div>
            <div className="rb-modal-actions">
              <button type="button" className="rb-btn" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button type="submit" className="rb-btn rb-btn-primary" disabled={saving}>
                {saving ? "Creating..." : "Create Offer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
