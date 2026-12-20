import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  Users,
  UserRound,
  AlertTriangle,
  Search,
  RefreshCw,
  PlusCircle,
  MinusCircle,
  X,
} from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(val || 0));

const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? val : d.toLocaleString("en-IN");
};

export default function WalletsPage() {
  const [tab, setTab] = useState("drivers"); // drivers | customers | driver_tx | customer_tx
  const [search, setSearch] = useState("");
  const [data, setData] = useState({
    summary: {},
    customers: [],
    drivers: [],
    customer_transactions: [],
    driver_transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadWallets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getWallets(getAdminToken(), search);
      if (res?.success) setData(res.data || {});
    } catch (err) {
      setError(err.message || "Failed to load wallets");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadWallets, 250);
    return () => clearTimeout(t);
  }, [loadWallets]);

  const submitAdjustment = async (e) => {
    e.preventDefault();
    if (!modal) return;
    setSaving(true);
    setError("");
    try {
      const res = await adminApi.adjustWallet(getAdminToken(), {
        target_type: modal.target_type,
        target_id: modal.target_id,
        type: modal.type,
        amount: Number(modal.amount),
        description: modal.description,
      });
      if (res?.success) {
        setNotice(res.message);
        setModal(null);
        await loadWallets();
      }
    } catch (err) {
      setError(err.message || "Wallet adjustment failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rb-page">
      <header className="rb-header">
        <div>
          <span className="rb-eyebrow">WALLET LEDGER & COMMISSION PAYOUTS</span>
          <h1>Wallets & Transactions</h1>
          <p>View customer & driver wallet balances, commission deductions, and post manual adjustments.</p>
        </div>
        <button type="button" className="rb-btn" onClick={loadWallets} disabled={loading}>
          <RefreshCw size={15} /> Refresh
        </button>
      </header>

      <section className="rb-stats-grid">
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-green"><UserRound size={21} /></div>
          <div>
            <span>Total Driver Wallets</span>
            <strong>{formatINR(data.summary?.total_driver_balance)}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-blue"><Users size={21} /></div>
          <div>
            <span>Total Customer Wallets</span>
            <strong>{formatINR(data.summary?.total_customer_balance)}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-red"><AlertTriangle size={21} /></div>
          <div>
            <span>Negative Balance Drivers</span>
            <strong>{data.summary?.negative_drivers_count ?? 0}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-yellow"><Wallet size={21} /></div>
          <div>
            <span>Recent Ledger Entries</span>
            <strong>
              {(data.driver_transactions?.length || 0) + (data.customer_transactions?.length || 0)}
            </strong>
          </div>
        </article>
      </section>

      <section className="rb-card">
        <div className="rb-tabs">
          <button type="button" className={`rb-tab ${tab === "drivers" ? "active" : ""}`} onClick={() => setTab("drivers")}>
            Driver Wallets ({data.drivers?.length || 0})
          </button>
          <button type="button" className={`rb-tab ${tab === "customers" ? "active" : ""}`} onClick={() => setTab("customers")}>
            Customer Wallets ({data.customers?.length || 0})
          </button>
          <button type="button" className={`rb-tab ${tab === "driver_tx" ? "active" : ""}`} onClick={() => setTab("driver_tx")}>
            Driver Ledger ({data.driver_transactions?.length || 0})
          </button>
          <button type="button" className={`rb-tab ${tab === "customer_tx" ? "active" : ""}`} onClick={() => setTab("customer_tx")}>
            Customer Ledger ({data.customer_transactions?.length || 0})
          </button>
        </div>

        {(tab === "drivers" || tab === "customers") && (
          <div className="rb-toolbar">
            <div className="rb-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, phone, email or ID..."
              />
            </div>
          </div>
        )}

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
          {tab === "drivers" && (
            <>
              <div
                style={{
                  margin: "12px 16px 4px",
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  fontSize: 12.5,
                  color: "#475569",
                }}
              >
                <strong>How Driver Wallets Work:</strong> Cash rides deduct the platform fee (₹7–₹15) from the driver&apos;s wallet — a <strong>negative</strong> balance means the driver owes Buddy Ride. Use <strong>+ Credit</strong> when a driver pays dues / recharges wallet (or for bonuses), and <strong>− Debit</strong> when settling positive earnings payouts to their bank/UPI.
              </div>
              <table className="rb-table">
              <thead>
                <tr>
                  <th>Driver</th>
                  <th>Phone</th>
                  <th>KYC</th>
                  <th>Platform Fee Rule</th>
                  <th>Wallet Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.drivers?.map((d) => (
                  <tr key={d.id}>
                    <td><strong>{d.full_name}</strong> <small style={{ color: "#64748b" }}>#{d.id}</small></td>
                    <td>{d.phone}</td>
                    <td><span className={`rb-pill ${d.verification_status === "APPROVED" ? "rb-pill-green" : "rb-pill-yellow"}`}>{d.verification_status}</span></td>
                    <td>{d.commission_rate}% <small style={{ color: "#64748b" }}>(₹7–₹15/ride)</small></td>
                    <td>
                      <strong style={{ color: Number(d.wallet_balance) < 0 ? "#b91c1c" : "#065f46" }}>
                        {formatINR(d.wallet_balance)}
                      </strong>
                    </td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="rb-btn rb-btn-success rb-btn-sm"
                        onClick={() => setModal({ target_type: "DRIVER", target_id: d.id, name: d.full_name, type: "CREDIT", amount: "", description: "Wallet recharge / dues settlement" })}
                      >
                        <PlusCircle size={13} /> Credit
                      </button>
                      <button
                        type="button"
                        className="rb-btn rb-btn-danger rb-btn-sm"
                        onClick={() => setModal({ target_type: "DRIVER", target_id: d.id, name: d.full_name, type: "DEBIT", amount: "", description: "Bank payout / manual fee deduction" })}
                      >
                        <MinusCircle size={13} /> Debit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </>
          )}

          {tab === "customers" && (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Wallet Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.customers?.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.full_name}</strong> <small style={{ color: "#64748b" }}>#{c.id}</small></td>
                    <td>{c.phone}</td>
                    <td>{c.email}</td>
                    <td><strong>{formatINR(c.wallet_balance)}</strong></td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="rb-btn rb-btn-success rb-btn-sm"
                        onClick={() => setModal({ target_type: "CUSTOMER", target_id: c.id, name: c.full_name, type: "CREDIT", amount: "", description: "Refund / Promo credit" })}
                      >
                        <PlusCircle size={13} /> Credit
                      </button>
                      <button
                        type="button"
                        className="rb-btn rb-btn-danger rb-btn-sm"
                        onClick={() => setModal({ target_type: "CUSTOMER", target_id: c.id, name: c.full_name, type: "DEBIT", amount: "", description: "Manual adjustment" })}
                      >
                        <MinusCircle size={13} /> Debit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "driver_tx" && (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Driver</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Balance After</th>
                  <th>Ride ID</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.driver_transactions?.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>{t.full_name} <small style={{ color: "#64748b" }}>#{t.driver_id}</small></td>
                    <td><span className={`rb-pill ${t.type === "CREDIT" || t.type === "TOPUP" ? "rb-pill-green" : "rb-pill-red"}`}>{t.type}</span></td>
                    <td><strong>{formatINR(t.amount)}</strong></td>
                    <td>{formatINR(t.balance_after)}</td>
                    <td>{t.ride_id ? `#${t.ride_id}` : "—"}</td>
                    <td>{t.description || "—"}</td>
                    <td>{formatDateTime(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "customer_tx" && (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.customer_transactions?.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>{t.full_name} <small style={{ color: "#64748b" }}>#{t.user_id}</small></td>
                    <td><span className={`rb-pill ${t.type === "CREDIT" ? "rb-pill-green" : "rb-pill-red"}`}>{t.type}</span></td>
                    <td><strong>{formatINR(t.amount)}</strong></td>
                    <td>{t.description || "—"}</td>
                    <td>{formatDateTime(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {modal && (
        <div className="rb-modal-backdrop" onClick={() => setModal(null)}>
          <form className="rb-modal" onClick={(e) => e.stopPropagation()} onSubmit={submitAdjustment}>
            <div className="rb-modal-head">
              <h3>{modal.type} {modal.target_type} Wallet</h3>
              <button type="button" className="rb-btn rb-btn-sm" onClick={() => setModal(null)}><X size={15} /></button>
            </div>
            <p style={{ marginTop: 0, fontSize: 13, color: "#475569" }}>
              Account: <strong>{modal.name}</strong> (#{modal.target_id})
            </p>
            <div className="rb-form-group">
              <label>Amount (INR)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={modal.amount}
                onChange={(e) => setModal({ ...modal, amount: e.target.value })}
                placeholder="Enter amount e.g. 200"
              />
            </div>
            <div className="rb-form-group">
              <label>Description / Reason</label>
              <input
                type="text"
                required
                value={modal.description}
                onChange={(e) => setModal({ ...modal, description: e.target.value })}
              />
            </div>
            <div className="rb-modal-actions">
              <button type="button" className="rb-btn" onClick={() => setModal(null)}>Cancel</button>
              <button type="submit" className="rb-btn rb-btn-primary" disabled={saving}>
                {saving ? "Processing..." : `Confirm ${modal.type}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
