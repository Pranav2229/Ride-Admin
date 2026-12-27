import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { adminApi, getAdminToken } from "../services/api";
import "../styles/AdminSharedPages.css";

export default function ReportsPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState({
    summary: {
      completed_rides: 0,
      gross_revenue: 0,
      total_commission: 0,
      total_driver_net: 0,
      total_tax: 0,
      total_discount: 0,
    },
    monthly: [],
    payment_methods: [],
    transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    const token = getAdminToken();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.getReports(token, { from: fromDate, to: toDate });
      if (res.success && res.data) {
        setData(res.data);
      } else {
        setError(res.message || "Failed to load financial reports");
      }
    } catch (err) {
      setError(err.message || "Network error loading reports");
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    const t = setTimeout(loadReports, 0);
    return () => clearTimeout(t);
  }, [loadReports]);

  const summary = data.summary || {};
  const monthly = data.monthly || [];
  const paymentMethods = data.payment_methods || [];
  const transactions = data.transactions || [];
  const maxRevenue = Math.max(1, ...monthly.map((m) => Number(m.revenue || 0)));

  const exportCsv = () => {
    const headers = [
      "Ride ID",
      "Date",
      "Customer",
      "Driver",
      "Final Fare",
      "Commission",
      "Driver Net",
      "Discount",
      "Method",
      "Payment Status",
    ];
    const rows = transactions.map((t) => [
      t.ride_unique_id || t.id,
      t.created_at || "",
      t.customer_name || "",
      t.driver_name || "",
      Number(t.final_amount || 0).toFixed(2),
      Number(t.commission_amount || 0).toFixed(2),
      Number(t.net_amount || 0).toFixed(2),
      Number(t.discount_amount || 0).toFixed(2),
      t.payment_method || "",
      t.payment_status || "",
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "buddyride-revenue-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rb-page">
      <div className="rb-header">
        <div>
          <h1>Revenue &amp; Financial Reports</h1>
          <p>Platform gross revenue, admin commission, driver net payouts, and payment channel analytics.</p>
        </div>
        <div className="rb-header-actions">
          <button
            type="button"
            className="rb-btn"
            onClick={exportCsv}
            disabled={transactions.length === 0}
          >
            <Download size={15} />
            Export CSV
          </button>
          <button type="button" className="rb-btn" onClick={loadReports} disabled={loading}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="rb-notice rb-notice-error">{error}</div>}

      <div className="rb-card" style={{ padding: 16 }}>
        <div className="rb-filter-group">
          <label style={{ fontSize: 13, fontWeight: 600, color: "#475569" }}>
            Date Range:
          </label>
          <input
            type="date"
            className="rb-input"
            style={{ width: 160 }}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
          <span style={{ color: "#64748b" }}>to</span>
          <input
            type="date"
            className="rb-input"
            style={{ width: 160 }}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              className="rb-btn"
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="rb-stats-grid">
        <div className="rb-stat-card">
          <div className="rb-stat-label">Paid Rides</div>
          <div className="rb-stat-value">{Number(summary.completed_rides || 0)}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Gross Paid Revenue</div>
          <div className="rb-stat-value">₹{Number(summary.gross_revenue || 0).toFixed(2)}</div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Platform Commission</div>
          <div className="rb-stat-value" style={{ color: "#047857" }}>
            ₹{Number(summary.total_commission || 0).toFixed(2)}
          </div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Driver Net Earnings</div>
          <div className="rb-stat-value" style={{ color: "#1d4ed8" }}>
            ₹{Number(summary.total_driver_net || 0).toFixed(2)}
          </div>
        </div>
        <div className="rb-stat-card">
          <div className="rb-stat-label">Promo Discounts</div>
          <div className="rb-stat-value" style={{ color: "#b45309" }}>
            ₹{Number(summary.total_discount || 0).toFixed(2)}
          </div>
        </div>
        {Number(summary.unpaid_rides || 0) > 0 && (
          <div className="rb-stat-card">
            <div className="rb-stat-label">Unpaid / Disputed ({summary.unpaid_rides})</div>
            <div className="rb-stat-value" style={{ color: "#dc2626" }}>
              ₹{Number(summary.unpaid_amount || 0).toFixed(2)}
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 16,
        }}
      >
        <div className="rb-card" style={{ padding: 18 }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15 }}>Monthly Revenue Breakdown</h3>
          {loading ? (
            <div className="rb-empty">Loading monthly trend...</div>
          ) : monthly.length === 0 ? (
            <div className="rb-empty">No completed ride revenue in this period.</div>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {monthly.map((m) => {
                const pct = Math.max(4, Math.round((Number(m.revenue || 0) / maxRevenue) * 100));
                return (
                  <div key={m.month}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 700 }}>{m.month}</span>
                      <span style={{ color: "#475569" }}>
                        {m.rides} rides • ₹{Number(m.revenue || 0).toFixed(2)} (Comm ₹
                        {Number(m.commission || 0).toFixed(2)})
                      </span>
                    </div>
                    <div
                      style={{
                        height: 10,
                        borderRadius: 999,
                        background: "#f1f5f9",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: "#0284c7",
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rb-card" style={{ padding: 18 }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15 }}>Payment Method Mix</h3>
          {loading ? (
            <div className="rb-empty">Loading payment mix...</div>
          ) : paymentMethods.length === 0 ? (
            <div className="rb-empty">No completed payment data found.</div>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {paymentMethods.map((pm) => (
                <div
                  key={pm.method}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: 10,
                    background: "#f8fafc",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{pm.method}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{pm.count} completed rides</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>
                    ₹{Number(pm.amount || 0).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rb-card">
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #e2e8f0", fontWeight: 700 }}>
          Recent Completed Ride Financial Entries
        </div>
        <div className="rb-table-wrap">
          {loading ? (
            <div className="rb-empty">Loading entries...</div>
          ) : transactions.length === 0 ? (
            <div className="rb-empty">No completed transactions for this range.</div>
          ) : (
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Ride ID</th>
                  <th>Customer</th>
                  <th>Driver</th>
                  <th>Final Fare</th>
                  <th>Commission</th>
                  <th>Driver Net</th>
                  <th>Method</th>
                  <th>Payment Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="rb-mono" style={{ fontWeight: 700 }}>
                      {t.ride_unique_id || `#${t.id}`}
                    </td>
                    <td>{t.customer_name || "—"}</td>
                    <td>{t.driver_name || "—"}</td>
                    <td style={{ fontWeight: 700 }}>₹{Number(t.final_amount || 0).toFixed(2)}</td>
                    <td style={{ color: "#047857", fontWeight: 600 }}>
                      ₹{Number(t.commission_amount || 0).toFixed(2)}
                    </td>
                    <td>₹{Number(t.net_amount || 0).toFixed(2)}</td>
                    <td>{t.payment_method || "CASH"}</td>
                    <td>
                      <span
                        className={`rb-pill ${
                          t.payment_status === "PAID" || t.payment_status === "COMPLETED"
                            ? "rb-pill-success"
                            : t.payment_status === "FAILED"
                              ? "rb-pill-danger"
                              : "rb-pill-warning"
                        }`}
                      >
                        {t.payment_status || "PENDING"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
