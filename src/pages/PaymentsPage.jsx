import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Search,
  RefreshCw,
  Download,
  RotateCcw,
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
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState("transactions");
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({});
  const [disputes, setDisputes] = useState([]);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [resolveModal, setResolveModal] = useState(null);
  const [resolving, setResolving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAdminToken();
      const [payRes, dispRes] = await Promise.all([
        adminApi.getPayments(token, {
          status: statusFilter,
          method: methodFilter,
          search,
          from: fromDate,
          to: toDate,
        }),
        adminApi.getPaymentDisputes(token),
      ]);

      if (payRes?.success) {
        setPayments(payRes.data?.payments || []);
        setSummary(payRes.data?.summary || {});
      }
      if (dispRes?.success) {
        setDisputes(dispRes.data || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load payment records");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, methodFilter, search, fromDate, toDate]);

  useEffect(() => {
    const t = setTimeout(loadData, 250);
    return () => clearTimeout(t);
  }, [loadData]);

  const exportCsv = () => {
    const headers = [
      "Payment ID",
      "Ride ID",
      "Customer",
      "Driver",
      "Amount",
      "Method",
      "Gateway",
      "Status",
      "Transaction ID",
      "Date",
    ];
    const rows = payments.map((p) => [
      p.id,
      p.ride_unique_id || `#${p.ride_id}`,
      p.customer_name || "",
      p.driver_name || "",
      p.amount,
      p.payment_method || "",
      p.payment_gateway || "",
      p.payment_status || "",
      p.transaction_id || p.gateway_order_id || "",
      p.created_at || "",
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "buddyride-payment-transactions.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleResolveDispute = async (e) => {
    e.preventDefault();
    if (!resolveModal) return;
    setResolving(true);
    try {
      const token = getAdminToken();
      const res = await adminApi.resolvePaymentDispute(token, resolveModal.ride_id, {
        payment_method: resolveModal.payment_method || "Cash",
        resolution_note: resolveModal.note,
        adjust_wallets: resolveModal.adjust_wallets !== false,
      });
      if (res?.success) {
        setNotice(`Ride #${resolveModal.ride_id} payment settled.`);
        setResolveModal(null);
        await loadData();
      }
    } catch (err) {
      setError(err.message || "Failed to settle dispute");
    } finally {
      setResolving(false);
    }
  };

  const statusPillClass = (s) => {
    const u = String(s || "").toUpperCase();
    if (u === "CAPTURED" || u === "PAID") return "rb-pill rb-pill-green";
    if (u === "PENDING") return "rb-pill rb-pill-yellow";
    return "rb-pill rb-pill-red";
  };

  return (
    <div className="rb-page">
      <header className="rb-header">
        <div>
          <span className="rb-eyebrow">FINANCE & SETTLEMENTS</span>
          <h1>Payment Transactions & Disputes</h1>
          <p>Monitor Razorpay, Cash, UPI and Wallet payments across all rides.</p>
        </div>

        <div className="rb-header-actions">
          <button type="button" className="rb-btn" onClick={loadData} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="rb-btn rb-btn-primary" onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </header>

      <section className="rb-stats-grid">
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-green"><CheckCircle2 size={21} /></div>
          <div>
            <span>Captured Payments ({summary.captured_count ?? 0})</span>
            <strong>{formatINR(summary.captured_total)}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-yellow"><Clock3 size={21} /></div>
          <div>
            <span>Pending ({summary.pending_count ?? 0})</span>
            <strong>{formatINR(summary.pending_total)}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-red"><AlertTriangle size={21} /></div>
          <div>
            <span>Failed ({summary.failed_count ?? 0})</span>
            <strong>{formatINR(summary.failed_total)}</strong>
          </div>
        </article>
        <article className="rb-stat-card">
          <div className="rb-stat-icon rb-icon-blue"><CreditCard size={21} /></div>
          <div>
            <span>Open Ride Disputes</span>
            <strong>{disputes.length}</strong>
          </div>
        </article>
      </section>

      <section className="rb-card">
        <div className="rb-tabs">
          <button
            type="button"
            className={`rb-tab ${activeTab === "transactions" ? "active" : ""}`}
            onClick={() => setActiveTab("transactions")}
          >
            All Payment Transactions ({payments.length})
          </button>
          <button
            type="button"
            className={`rb-tab ${activeTab === "disputes" ? "active" : ""}`}
            onClick={() => setActiveTab("disputes")}
          >
            Unpaid / Disputed Rides ({disputes.length})
          </button>
        </div>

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

        {activeTab === "transactions" ? (
          <>
            <div className="rb-toolbar">
              <div className="rb-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transaction ID, order ID, ride, customer, driver..."
                />
              </div>

              <select className="rb-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="ALL">All Status</option>
                <option value="CAPTURED">Captured</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>

              <select className="rb-select" value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
                <option value="ALL">All Methods</option>
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="WALLET">Wallet</option>
                <option value="CARD">Card</option>
              </select>

              <input type="date" className="rb-input" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              <input type="date" className="rb-input" value={toDate} onChange={(e) => setToDate(e.target.value)} />

              <button
                type="button"
                className="rb-btn"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("ALL");
                  setMethodFilter("ALL");
                  setFromDate("");
                  setToDate("");
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <div className="rb-table-wrap">
              <table className="rb-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Ride</th>
                    <th>Customer</th>
                    <th>Driver</th>
                    <th>Amount</th>
                    <th>Method / Gateway</th>
                    <th>Txn / Order Ref</th>
                    <th>Status</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={9} className="rb-empty">Loading payment transactions...</td></tr>
                  ) : payments.length === 0 ? (
                    <tr><td colSpan={9} className="rb-empty">No payment transactions found.</td></tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id}>
                        <td>#{p.id}</td>
                        <td>
                          <strong>{p.ride_unique_id || (p.ride_id ? `Ride #${p.ride_id}` : "Wallet Top-up")}</strong>
                          {p.commission_amount != null && (
                            <div style={{ fontSize: 11, color: "#64748b" }}>
                              Comm: {formatINR(p.commission_amount)} | Net: {formatINR(p.net_amount)}
                            </div>
                          )}
                        </td>
                        <td>
                          <div>{p.customer_name || "—"}</div>
                          <small style={{ color: "#64748b" }}>{p.customer_phone || ""}</small>
                        </td>
                        <td>
                          <div>{p.driver_name || "—"}</div>
                          <small style={{ color: "#64748b" }}>{p.driver_phone || ""}</small>
                        </td>
                        <td><strong>{formatINR(p.amount)}</strong></td>
                        <td>
                          <span className="rb-pill rb-pill-blue">{p.payment_method || "—"}</span>
                          <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>
                            {p.payment_gateway || "INTERNAL"}
                          </div>
                        </td>
                        <td style={{ fontSize: 12 }}>
                          <div>{p.transaction_id || p.gateway_payment_id || "—"}</div>
                          {p.gateway_order_id && (
                            <small style={{ color: "#64748b" }}>{p.gateway_order_id}</small>
                          )}
                        </td>
                        <td>
                          <span className={statusPillClass(p.payment_status)}>{p.payment_status}</span>
                          {p.failure_reason && (
                            <div style={{ fontSize: 11, color: "#b91c1c", marginTop: 3 }}>
                              {p.failure_reason}
                            </div>
                          )}
                        </td>
                        <td>{formatDateTime(p.paid_at || p.created_at)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="rb-table-wrap">
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride</th>
                  <th>Customer</th>
                  <th>Driver</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Issue Reason / Note</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {disputes.length === 0 ? (
                  <tr><td colSpan={8} className="rb-empty">No unpaid or disputed rides right now.</td></tr>
                ) : (
                  disputes.map((d) => (
                    <tr key={d.ride_id}>
                      <td><strong>{d.ride_unique_id || `#${d.ride_id}`}</strong></td>
                      <td>
                        <div>
                          {d.customer_name || "—"}{" "}
                          {d.customer_blocked && (
                            <span className="rb-pill rb-pill-red" style={{ fontSize: 10 }}>
                              BLOCKED
                            </span>
                          )}
                        </div>
                        <small style={{ color: "#64748b" }}>
                          {d.customer_phone}
                          {d.customer_wallet_balance != null
                            ? ` • Wallet: ${formatINR(d.customer_wallet_balance)}`
                            : ""}
                        </small>
                      </td>
                      <td>
                        <div>{d.driver_name || "—"}</div>
                        <small style={{ color: "#64748b" }}>{d.driver_phone}</small>
                      </td>
                      <td><strong>{formatINR(d.final_amount)}</strong></td>
                      <td>{d.payment_method || "—"}</td>
                      <td><span className={statusPillClass(d.payment_status)}>{d.payment_status}</span></td>
                      <td>
                        <div><strong>{d.payment_failure_reason || "Payment pending"}</strong></div>
                        <small style={{ color: "#64748b" }}>{d.payment_failure_note || "—"}</small>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="rb-btn rb-btn-success rb-btn-sm"
                          onClick={() =>
                            setResolveModal({
                              ride_id: d.ride_id,
                              ride_unique_id: d.ride_unique_id,
                              amount: d.final_amount,
                              payment_method: d.payment_method || "Cash",
                              note: "",
                              adjust_wallets: true,
                            })
                          }
                        >
                          Mark Settled
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {resolveModal && (
        <div className="rb-modal-backdrop" onClick={() => setResolveModal(null)}>
          <form className="rb-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleResolveDispute}>
            <div className="rb-modal-head">
              <h3>Resolve Ride Payment #{resolveModal.ride_id}</h3>
              <button type="button" className="rb-btn rb-btn-sm" onClick={() => setResolveModal(null)}>
                <X size={15} />
              </button>
            </div>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 0 }}>
              Amount to mark settled: <strong>{formatINR(resolveModal.amount)}</strong>
            </p>
            <div className="rb-form-group">
              <label>Settlement Method</label>
              <select
                value={resolveModal.payment_method}
                onChange={(e) => setResolveModal({ ...resolveModal, payment_method: e.target.value })}
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Wallet">Wallet</option>
                <option value="Admin Adjustment">Admin Adjustment</option>
              </select>
            </div>
            <div className="rb-form-group">
              <label>Resolution Note</label>
              <textarea
                rows={3}
                value={resolveModal.note}
                onChange={(e) => setResolveModal({ ...resolveModal, note: e.target.value })}
                placeholder="e.g. Collected offline via UPI UTR #123456"
              />
            </div>
            <div className="rb-form-group" style={{ marginBottom: 14 }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: 8, cursor: "pointer", fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={resolveModal.adjust_wallets !== false}
                  onChange={(e) =>
                    setResolveModal({ ...resolveModal, adjust_wallets: e.target.checked })
                  }
                  style={{ marginTop: 3 }}
                />
                <span>
                  Adjust driver &amp; customer wallets automatically
                  <div style={{ fontSize: 11, fontWeight: 400, color: "#64748b", marginTop: 2 }}>
                    Cash: ensures platform commission is debited from driver. UPI / Wallet / Admin: credits driver net payout (and debits customer wallet if Wallet is chosen).
                  </div>
                </span>
              </label>
            </div>
            <div className="rb-modal-actions">
              <button type="button" className="rb-btn" onClick={() => setResolveModal(null)}>Cancel</button>
              <button type="submit" className="rb-btn rb-btn-primary" disabled={resolving}>
                {resolving ? "Settling..." : "Confirm Mark Paid"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
