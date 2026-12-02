// import React, { useState, useMemo } from "react";
// import {
//   Wallet,
//   IndianRupee,
//   CheckCircle,
//   XCircle,
//   Search,
//   Download,
//   Eye,
//   CreditCard,
//   CalendarDays,
//   ArrowUpRight,
//   ArrowDownRight,
//   X,
//   RefreshCw,
//   Receipt,
//   Filter,
//   Clock,
// } from "lucide-react";

// import "../styles/PaymentsPage.css";

// // =====================================================
// // DEMO PAYMENT DATA
// // Replace with backend API data later.
// // =====================================================

// const initialPayments = [
//   {
//     id: "PAY-1001",
//     rideId: "RIDE-501",
//     customer: "Rahul Sharma",
//     email: "rahul@gmail.com",
//     amount: 450,
//     method: "UPI",
//     date: "2026-11-17T10:30:00",
//     status: "Success",
//     transactionId: "TXN839201",
//   },
//   {
//     id: "PAY-1002",
//     rideId: "RIDE-502",
//     customer: "Priya Patil",
//     email: "priya@gmail.com",
//     amount: 320,
//     method: "Cash",
//     date: "2026-11-17T11:15:00",
//     status: "Success",
//     transactionId: "TXN839202",
//   },
//   {
//     id: "PAY-1003",
//     rideId: "RIDE-503",
//     customer: "Amit Kulkarni",
//     email: "amit@gmail.com",
//     amount: 680,
//     method: "Card",
//     date: "2026-11-17T12:45:00",
//     status: "Pending",
//     transactionId: "TXN839203",
//   },
//   {
//     id: "PAY-1004",
//     rideId: "RIDE-504",
//     customer: "Sneha Deshmukh",
//     email: "sneha@gmail.com",
//     amount: 250,
//     method: "UPI",
//     date: "2026-11-16T14:20:00",
//     status: "Failed",
//     transactionId: "TXN839204",
//   },
//   {
//     id: "PAY-1005",
//     rideId: "RIDE-505",
//     customer: "Rohit Jadhav",
//     email: "rohit@gmail.com",
//     amount: 520,
//     method: "Online",
//     date: "2026-11-16T16:10:00",
//     status: "Success",
//     transactionId: "TXN839205",
//   },
//   {
//     id: "PAY-1006",
//     rideId: "RIDE-506",
//     customer: "Neha Singh",
//     email: "neha@gmail.com",
//     amount: 390,
//     method: "UPI",
//     date: "2026-11-16T17:35:00",
//     status: "Success",
//     transactionId: "TXN839206",
//   },
//   {
//     id: "PAY-1007",
//     rideId: "RIDE-507",
//     customer: "Akash More",
//     email: "akash@gmail.com",
//     amount: 750,
//     method: "Card",
//     date: "2026-11-15T09:40:00",
//     status: "Failed",
//     transactionId: "TXN839207",
//   },
//   {
//     id: "PAY-1008",
//     rideId: "RIDE-508",
//     customer: "Pooja Pawar",
//     email: "pooja@gmail.com",
//     amount: 410,
//     method: "Cash",
//     date: "2026-11-15T13:25:00",
//     status: "Pending",
//     transactionId: "TXN839208",
//   },
// ];

// function PaymentsPage() {
//   const [payments] = useState(initialPayments);
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("All");
//   const [methodFilter, setMethodFilter] = useState("All");
//   const [dateFilter, setDateFilter] = useState("");
//   const [selectedPayment, setSelectedPayment] = useState(null);

//   // =====================================================
//   // SUMMARY CALCULATIONS
//   // =====================================================

//   const totalPayments = payments.length;

//   const successfulPayments = payments.filter(
//     (payment) => payment.status === "Success"
//   );

//   const failedPayments = payments.filter(
//     (payment) => payment.status === "Failed"
//   );

//   const pendingPayments = payments.filter(
//     (payment) => payment.status === "Pending"
//   );

//   const totalRevenue = successfulPayments.reduce(
//     (total, payment) => total + payment.amount,
//     0
//   );

//   const successfulAmount = successfulPayments.reduce(
//     (total, payment) => total + payment.amount,
//     0
//   );

//   // =====================================================
//   // FILTER PAYMENTS
//   // =====================================================

//   const filteredPayments = useMemo(() => {
//     return payments.filter((payment) => {
//       const searchValue = search.toLowerCase();

//       const matchesSearch =
//         payment.id.toLowerCase().includes(searchValue) ||
//         payment.rideId.toLowerCase().includes(searchValue) ||
//         payment.customer.toLowerCase().includes(searchValue) ||
//         payment.transactionId.toLowerCase().includes(searchValue);

//       const matchesStatus =
//         statusFilter === "All" || payment.status === statusFilter;

//       const matchesMethod =
//         methodFilter === "All" || payment.method === methodFilter;

//       const paymentDate = payment.date.split("T")[0];
//       const matchesDate = !dateFilter || paymentDate === dateFilter;

//       return (
//         matchesSearch &&
//         matchesStatus &&
//         matchesMethod &&
//         matchesDate
//       );
//     });
//   }, [payments, search, statusFilter, methodFilter, dateFilter]);

//   // =====================================================
//   // FORMAT DATE
//   // =====================================================

//   const formatDate = (date) => {
//     return new Date(date).toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const formatTime = (date) => {
//     return new Date(date).toLocaleTimeString("en-IN", {
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   };

//   const formatCurrency = (amount) => {
//     return `₹${Number(amount).toLocaleString("en-IN")}`;
//   };

//   // =====================================================
//   // EXPORT CSV
//   // =====================================================

//   const exportPayments = () => {
//     const headers = [
//       "Payment ID",
//       "Ride ID",
//       "Customer",
//       "Email",
//       "Amount",
//       "Payment Method",
//       "Date",
//       "Status",
//       "Transaction ID",
//     ];

//     const rows = filteredPayments.map((payment) => [
//       payment.id,
//       payment.rideId,
//       payment.customer,
//       payment.email,
//       payment.amount,
//       payment.method,
//       payment.date,
//       payment.status,
//       payment.transactionId,
//     ]);

//     const csvContent = [headers, ...rows]
//       .map((row) =>
//         row
//           .map((value) => `"${String(value).replace(/"/g, '""')}"`)
//           .join(",")
//       )
//       .join("\n");

//     const blob = new Blob([csvContent], {
//       type: "text/csv;charset=utf-8;",
//     });

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");

//     link.href = url;
//     link.download = "ridebuddy-payments.csv";
//     link.click();

//     URL.revokeObjectURL(url);
//   };

//   // =====================================================
//   // RESET FILTERS
//   // =====================================================

//   const resetFilters = () => {
//     setSearch("");
//     setStatusFilter("All");
//     setMethodFilter("All");
//     setDateFilter("");
//   };

//   return (
//     <div className="payments-page">
//       {/* PAGE HEADER */}
//       <div className="payments-header">
//         <div>
//           <span className="payments-eyebrow">
//             FINANCIAL MANAGEMENT
//           </span>

//           <h1>Payments</h1>

//           <p>
//             Monitor transactions, payment status and platform revenue.
//           </p>
//         </div>

//         <button
//           className="payments-export-btn"
//           type="button"
//           onClick={exportPayments}
//         >
//           <Download size={17} />
//           Export CSV
//         </button>
//       </div>

//       {/* SUMMARY CARDS */}
//       <div className="payments-stats-grid">
//         <div className="payment-stat-card">
//           <div className="payment-stat-top">
//             <div className="payment-stat-icon purple">
//               <Wallet size={21} />
//             </div>
//             <span className="payment-stat-label">
//               Total Payments
//             </span>
//           </div>

//           <h2>{totalPayments}</h2>

//           <div className="payment-stat-footer">
//             <span className="stat-neutral">
//               <Receipt size={14} />
//               All transactions
//             </span>
//           </div>
//         </div>

//         <div className="payment-stat-card">
//           <div className="payment-stat-top">
//             <div className="payment-stat-icon green">
//               <IndianRupee size={21} />
//             </div>
//             <span className="payment-stat-label">
//               Total Revenue
//             </span>
//           </div>

//           <h2>{formatCurrency(totalRevenue)}</h2>

//           <div className="payment-stat-footer">
//             <span className="stat-positive">
//               <ArrowUpRight size={14} />
//               Successful payments
//             </span>
//           </div>
//         </div>

//         <div className="payment-stat-card">
//           <div className="payment-stat-top">
//             <div className="payment-stat-icon blue">
//               <CheckCircle size={21} />
//             </div>
//             <span className="payment-stat-label">
//               Successful Payments
//             </span>
//           </div>

//           <h2>{successfulPayments.length}</h2>

//           <div className="payment-stat-footer">
//             <span className="stat-positive">
//               <CheckCircle size={14} />
//               {formatCurrency(successfulAmount)} collected
//             </span>
//           </div>
//         </div>

//         <div className="payment-stat-card">
//           <div className="payment-stat-top">
//             <div className="payment-stat-icon red">
//               <XCircle size={21} />
//             </div>
//             <span className="payment-stat-label">
//               Failed Payments
//             </span>
//           </div>

//           <h2>{failedPayments.length}</h2>

//           <div className="payment-stat-footer">
//             <span className="stat-negative">
//               <ArrowDownRight size={14} />
//               {formatCurrency(
//                 failedPayments.reduce(
//                   (total, payment) => total + payment.amount,
//                   0
//                 )
//               )}{" "}
//               failed amount
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* PAYMENT STATUS OVERVIEW */}
//       <div className="payments-overview-card">
//         <div className="payments-overview-heading">
//           <div>
//             <h3>Payment Overview</h3>
//             <p>Current transaction status summary</p>
//           </div>

//           <div className="payments-overview-icon">
//             <CreditCard size={21} />
//           </div>
//         </div>

//         <div className="payments-overview-grid">
//           <div className="overview-item success-overview">
//             <div className="overview-icon success-overview-icon">
//               <CheckCircle size={19} />
//             </div>
//             <div className="overview-item-content">
//               <strong>{successfulPayments.length}</strong>
//               <span>Successful</span>
//             </div>
//             <span className="overview-item-indicator success-indicator" />
//           </div>

//           <div className="overview-item pending-overview">
//             <div className="overview-icon pending-overview-icon">
//               <Clock size={19} />
//             </div>
//             <div className="overview-item-content">
//               <strong>{pendingPayments.length}</strong>
//               <span>Pending</span>
//             </div>
//             <span className="overview-item-indicator pending-indicator" />
//           </div>

//           <div className="overview-item failed-overview">
//             <div className="overview-icon failed-overview-icon">
//               <XCircle size={19} />
//             </div>
//             <div className="overview-item-content">
//               <strong>{failedPayments.length}</strong>
//               <span>Failed</span>
//             </div>
//             <span className="overview-item-indicator failed-indicator" />
//           </div>
//         </div>
//       </div>

//       {/* TRANSACTIONS SECTION */}
//       <div className="payments-table-card">
//         <div className="payments-table-heading">
//           <div>
//             <h3>Recent Transactions</h3>
//             <p>
//               View and manage customer payment transactions.
//             </p>
//           </div>

//           <span className="payments-record-count">
//             {filteredPayments.length} Records
//           </span>
//         </div>

//         {/* FILTERS */}
//         <div className="payments-filters">
//           <div className="payments-search">
//             <Search size={17} />

//             <input
//               type="text"
//               placeholder="Search payment, ride or customer..."
//               value={search}
//               onChange={(event) => setSearch(event.target.value)}
//             />
//           </div>

//           <div className="payments-filter-control">
//             <Filter size={15} />

//             <select
//               value={statusFilter}
//               onChange={(event) => setStatusFilter(event.target.value)}
//             >
//               <option value="All">All Status</option>
//               <option value="Success">Success</option>
//               <option value="Pending">Pending</option>
//               <option value="Failed">Failed</option>
//             </select>
//           </div>

//           <div className="payments-filter-control">
//             <CreditCard size={15} />

//             <select
//               value={methodFilter}
//               onChange={(event) => setMethodFilter(event.target.value)}
//             >
//               <option value="All">All Methods</option>
//               <option value="UPI">UPI</option>
//               <option value="Cash">Cash</option>
//               <option value="Card">Card</option>
//               <option value="Online">Online</option>
//             </select>
//           </div>

//           <div className="payments-date-filter">
//             <CalendarDays size={15} />

//             <input
//               type="date"
//               value={dateFilter}
//               onChange={(event) => setDateFilter(event.target.value)}
//             />
//           </div>

//           <button
//             type="button"
//             className="payments-reset-btn"
//             onClick={resetFilters}
//             title="Reset filters"
//           >
//             <RefreshCw size={15} />
//           </button>
//         </div>

//         {/* TABLE */}
//         <div className="payments-table-wrapper">
//           <table className="payments-table">
//             <thead>
//               <tr>
//                 <th>PAYMENT ID</th>
//                 <th>CUSTOMER</th>
//                 <th>RIDE ID</th>
//                 <th>AMOUNT</th>
//                 <th>METHOD</th>
//                 <th>DATE & TIME</th>
//                 <th>STATUS</th>
//                 <th>ACTION</th>
//               </tr>
//             </thead>

//             <tbody>
//               {filteredPayments.length > 0 ? (
//                 filteredPayments.map((payment) => (
//                   <tr key={payment.id}>
//                     <td>
//                       <span className="payment-id">
//                         {payment.id}
//                       </span>
//                       <small className="payment-transaction-id">
//                         {payment.transactionId}
//                       </small>
//                     </td>

//                     <td>
//                       <div className="payment-customer">
//                         <div className="payment-customer-avatar">
//                           {payment.customer.charAt(0)}
//                         </div>

//                         <div>
//                           <strong>{payment.customer}</strong>
//                           <small>{payment.email}</small>
//                         </div>
//                       </div>
//                     </td>

//                     <td>
//                       <span className="payment-ride-id">
//                         {payment.rideId}
//                       </span>
//                     </td>

//                     <td>
//                       <strong className="payment-amount">
//                         {formatCurrency(payment.amount)}
//                       </strong>
//                     </td>

//                     <td>
//                       <span className="payment-method">
//                         <CreditCard size={14} />
//                         {payment.method}
//                       </span>
//                     </td>

//                     <td>
//                       <div className="payment-date">
//                         <span>{formatDate(payment.date)}</span>
//                         <small>{formatTime(payment.date)}</small>
//                       </div>
//                     </td>

//                     <td>
//                       <span
//                         className={`payment-status ${
//                           payment.status.toLowerCase()
//                         }`}
//                       >
//                         <span />
//                         {payment.status}
//                       </span>
//                     </td>

//                     <td>
//                       <button
//                         type="button"
//                         className="payment-view-btn"
//                         onClick={() => setSelectedPayment(payment)}
//                         title="View payment details"
//                       >
//                         <Eye size={16} />
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan="8">
//                     <div className="payments-empty">
//                       <Receipt size={32} />
//                       <strong>No payments found</strong>
//                       <span>
//                         Try changing your search or filters.
//                       </span>
//                     </div>
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         <div className="payments-table-footer">
//           <span>
//             Showing {filteredPayments.length} of {totalPayments} transactions
//           </span>
//         </div>
//       </div>

//       {/* PAYMENT DETAILS MODAL */}
//       {selectedPayment && (
//         <div
//           className="payment-modal-overlay"
//           onClick={() => setSelectedPayment(null)}
//         >
//           <div
//             className="payment-modal"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <div className="payment-modal-header">
//               <div>
//                 <h3>Payment Details</h3>
//                 <p>Transaction information</p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setSelectedPayment(null)}
//                 aria-label="Close"
//               >
//                 <X size={19} />
//               </button>
//             </div>

//             <div className="payment-modal-amount">
//               <span>Payment Amount</span>
//               <strong>
//                 {formatCurrency(selectedPayment.amount)}
//               </strong>

//               <span
//                 className={`payment-status ${
//                   selectedPayment.status.toLowerCase()
//                 }`}
//               >
//                 <span />
//                 {selectedPayment.status}
//               </span>
//             </div>

//             <div className="payment-modal-details">
//               <div>
//                 <span>Payment ID</span>
//                 <strong>{selectedPayment.id}</strong>
//               </div>

//               <div>
//                 <span>Transaction ID</span>
//                 <strong>{selectedPayment.transactionId}</strong>
//               </div>

//               <div>
//                 <span>Ride ID</span>
//                 <strong>{selectedPayment.rideId}</strong>
//               </div>

//               <div>
//                 <span>Customer Name</span>
//                 <strong>{selectedPayment.customer}</strong>
//               </div>

//               <div>
//                 <span>Email Address</span>
//                 <strong>{selectedPayment.email}</strong>
//               </div>

//               <div>
//                 <span>Payment Method</span>
//                 <strong>{selectedPayment.method}</strong>
//               </div>

//               <div>
//                 <span>Payment Date</span>
//                 <strong>{formatDate(selectedPayment.date)}</strong>
//               </div>

//               <div>
//                 <span>Payment Time</span>
//                 <strong>{formatTime(selectedPayment.date)}</strong>
//               </div>
//             </div>

//             <button
//               type="button"
//               className="payment-modal-close"
//               onClick={() => setSelectedPayment(null)}
//             >
//               Close Details
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default PaymentsPage;


















import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Wallet,
  IndianRupee,
  CheckCircle,
  XCircle,
  Search,
  Download,
  Eye,
  CreditCard,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  X,
  RefreshCw,
  Receipt,
  Filter,
  Clock,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { adminApi } from "../services/api";
import "../styles/PaymentsPage.css";

// =====================================================
// HELPERS
// =====================================================

const getToken = () =>
  localStorage.getItem("accessToken") ||
  sessionStorage.getItem("accessToken");

const unwrapData = (response) => response?.data ?? response;

const getPaymentStatus = (status) => {
  const value = String(status || "").toUpperCase();

  if (["CAPTURED", "SUCCESS", "COMPLETED"].includes(value)) {
    return "Success";
  }

  if (value === "FAILED") {
    return "Failed";
  }

  return "Pending";
};

const getBackendStatus = (status) => {
  if (status === "Success") return "CAPTURED";
  if (status === "Failed") return "FAILED";
  if (status === "Pending") return "PENDING";
  return "";
};

const getMethodLabel = (method) => {
  const value = String(method || "").toUpperCase();

  const labels = {
    UPI: "UPI",
    CARD: "Card",
    WALLET: "Wallet",
    WALLET_TOPUP: "Wallet Top-up",
    DRIVER_WALLET_TOPUP: "Driver Wallet Top-up",
    CASH: "Cash",
    ONLINE: "Online",
  };

  return labels[value] || method || "—";
};

const normalizePayment = (payment = {}) => {
  const customerName =
    payment.customer_name ||
    payment.driver_name ||
    (payment.payment_method === "DRIVER_WALLET_TOPUP"
      ? "Driver Wallet"
      : "Wallet Transaction");

  return {
    ...payment,
    id: payment.payment_id ? `PAY-${payment.payment_id}` : "—",
    paymentId: payment.payment_id,
    rideId: payment.ride_unique_id || "—",
    customer: customerName,
    email: "—",
    amount: Number(payment.amount || 0),
    method: getMethodLabel(payment.payment_method),
    rawMethod: payment.payment_method || "",
    date: payment.created_at || payment.paid_at || null,
    status: getPaymentStatus(payment.payment_status),
    transactionId: payment.transaction_id || "—",
  };
};

// =====================================================
// PAYMENTS PAGE
// =====================================================

function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [overview, setOverview] = useState({
    total_payments: 0,
    successful_payments: 0,
    pending_payments: 0,
    failed_payments: 0,
    total_revenue: 0,
  });

  const [statistics, setStatistics] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const limit = 10;
  const token = getToken();

  // =====================================================
  // FORMAT HELPERS
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  // =====================================================
  // FETCH PAYMENT OVERVIEW
  // =====================================================

  const fetchOverview = useCallback(async () => {
    if (!token) {
      setOverviewLoading(false);
      return;
    }

    try {
      setOverviewLoading(true);

      const [overviewResponse, statisticsResponse] = await Promise.all([
        adminApi.getPaymentsOverview(token),
        adminApi.getPaymentsStatistics(token),
      ]);

      if (overviewResponse?.success) {
        setOverview(unwrapData(overviewResponse) || {});
      }

      if (statisticsResponse?.success) {
        setStatistics(unwrapData(statisticsResponse) || []);
      }
    } catch (err) {
      console.error("Payments overview error:", err);
      setError(err.message || "Failed to load payment overview.");
    } finally {
      setOverviewLoading(false);
    }
  }, [token]);

  // =====================================================
  // FETCH PAYMENTS LIST
  // =====================================================

  const fetchPayments = useCallback(async () => {
    if (!token) {
      setError("Admin session not found. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const filters = {
        search: search.trim(),
        status: getBackendStatus(statusFilter),
        method: methodFilter === "All" ? "" : methodFilter,
        dateFrom: dateFilter,
        dateTo: dateFilter,
        page: currentPage,
        limit,
      };

      const response = await adminApi.getPayments(token, filters);

      if (!response?.success) {
        throw new Error(response?.message || "Failed to fetch payments.");
      }

      const paymentRows = Array.isArray(response.data)
        ? response.data
        : [];

      setPayments(paymentRows.map(normalizePayment));

      if (response.pagination) {
        setPagination(response.pagination);
      } else {
        setPagination({
          currentPage: 1,
          limit,
          totalRecords: paymentRows.length,
          totalPages: 1,
        });
      }
    } catch (err) {
      console.error("Payments list error:", err);
      setError(err.message || "Failed to load payments.");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [
    token,
    search,
    statusFilter,
    methodFilter,
    dateFilter,
    currentPage,
  ]);

  // =====================================================
  // INITIAL OVERVIEW REQUEST
  // =====================================================

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // =====================================================
  // FETCH LIST WHEN FILTERS CHANGE
  // =====================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPayments();
    }, search ? 400 : 0);

    return () => clearTimeout(timer);
  }, [fetchPayments, search]);

  // =====================================================
  // SUMMARY VALUES
  // =====================================================

  const totalPayments = Number(
    overview.total_payments ?? pagination.totalRecords ?? 0
  );

  const successfulCount = Number(overview.successful_payments || 0);
  const pendingCount = Number(overview.pending_payments || 0);
  const failedCount = Number(overview.failed_payments || 0);
  const totalRevenue = Number(overview.total_revenue || 0);

  const successfulAmount = totalRevenue;

  const sevenDaySummary = useMemo(() => {
    return statistics.reduce(
      (summary, item) => ({
        payments:
          summary.payments + Number(item.total_payments || 0),
        revenue:
          summary.revenue + Number(item.revenue || 0),
      }),
      { payments: 0, revenue: 0 }
    );
  }, [statistics]);

  // =====================================================
  // OPEN PAYMENT DETAILS
  // =====================================================

  const openPaymentDetails = async (payment) => {
    setSelectedPayment(payment);
    setDetailLoading(true);

    if (!token || !payment.paymentId) {
      setDetailLoading(false);
      return;
    }

    try {
      const response = await adminApi.getPaymentDetails(
        token,
        payment.paymentId
      );

      if (!response?.success) {
        throw new Error(
          response?.message || "Failed to fetch payment details."
        );
      }

      const details = unwrapData(response);

      if (details && !Array.isArray(details)) {
        setSelectedPayment({
          ...payment,
          ...normalizePayment(details),
          ...details,
          id: `PAY-${details.payment_id || payment.paymentId}`,
          rideId: details.ride_unique_id || "—",
          customer:
            details.customer_name ||
            details.driver_name ||
            payment.customer,
          email: "—",
          amount: Number(details.amount ?? payment.amount),
          method: getMethodLabel(
            details.payment_method || payment.rawMethod
          ),
          rawMethod: details.payment_method || payment.rawMethod,
          date:
            details.created_at ||
            details.paid_at ||
            payment.date,
          status: getPaymentStatus(
            details.payment_status || payment.status
          ),
          transactionId:
            details.transaction_id || payment.transactionId,
        });
      }
    } catch (err) {
      console.error("Payment details error:", err);
      setError(err.message || "Failed to load payment details.");
    } finally {
      setDetailLoading(false);
    }
  };

  // =====================================================
  // EXPORT CSV
  // =====================================================

  const exportPayments = () => {
    const headers = [
      "Payment ID",
      "Ride ID",
      "Customer / Driver",
      "Amount",
      "Currency",
      "Payment Method",
      "Payment Gateway",
      "Date",
      "Status",
      "Transaction ID",
    ];

    const rows = payments.map((payment) => [
      payment.id,
      payment.rideId,
      payment.customer,
      payment.amount,
      payment.currency || "INR",
      payment.method,
      payment.payment_gateway || "—",
      payment.date || "—",
      payment.status,
      payment.transactionId,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ridebuddy-payments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setMethodFilter("All");
    setDateFilter("");
    setCurrentPage(1);
  };

  // =====================================================
  // FILTER CHANGE HANDLERS
  // =====================================================

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleMethodChange = (value) => {
    setMethodFilter(value);
    setCurrentPage(1);
  };

  const handleDateChange = (value) => {
    setDateFilter(value);
    setCurrentPage(1);
  };

  // =====================================================
  // PAGINATION
  // =====================================================

  const goToPreviousPage = () => {
    setCurrentPage((page) => Math.max(page - 1, 1));
  };

  const goToNextPage = () => {
    setCurrentPage((page) =>
      Math.min(page + 1, pagination.totalPages || 1)
    );
  };

  // =====================================================
  // LOADING / ERROR STATES
  // =====================================================

  const isInitialLoading = loading && payments.length === 0;

  return (
    <div className="payments-page">
      {/* PAGE HEADER */}
      <div className="payments-header">
        <div>
          <span className="payments-eyebrow">
            FINANCIAL MANAGEMENT
          </span>

          <h1>Payments</h1>

          <p>
            Monitor transactions, payment status and platform revenue.
          </p>
        </div>

        <button
          className="payments-export-btn"
          type="button"
          onClick={exportPayments}
          disabled={payments.length === 0}
        >
          <Download size={17} />
          Export CSV
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="payments-stats-grid">
        <div className="payment-stat-card">
          <div className="payment-stat-top">
            <div className="payment-stat-icon purple">
              <Wallet size={21} />
            </div>
            <span className="payment-stat-label">
              Total Payments
            </span>
          </div>

          <h2>
            {overviewLoading ? "..." : totalPayments}
          </h2>

          <div className="payment-stat-footer">
            <span className="stat-neutral">
              <Receipt size={14} />
              All transactions
            </span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-top">
            <div className="payment-stat-icon green">
              <IndianRupee size={21} />
            </div>
            <span className="payment-stat-label">
              Total Revenue
            </span>
          </div>

          <h2>
            {overviewLoading ? "..." : formatCurrency(totalRevenue)}
          </h2>

          <div className="payment-stat-footer">
            <span className="stat-positive">
              <ArrowUpRight size={14} />
              Successful payments
            </span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-top">
            <div className="payment-stat-icon blue">
              <CheckCircle size={21} />
            </div>
            <span className="payment-stat-label">
              Successful Payments
            </span>
          </div>

          <h2>
            {overviewLoading ? "..." : successfulCount}
          </h2>

          <div className="payment-stat-footer">
            <span className="stat-positive">
              <CheckCircle size={14} />
              {formatCurrency(successfulAmount)} collected
            </span>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-top">
            <div className="payment-stat-icon red">
              <XCircle size={21} />
            </div>
            <span className="payment-stat-label">
              Failed Payments
            </span>
          </div>

          <h2>
            {overviewLoading ? "..." : failedCount}
          </h2>

          <div className="payment-stat-footer">
            <span className="stat-negative">
              <ArrowDownRight size={14} />
              Failed transactions
            </span>
          </div>
        </div>
      </div>

      {/* PAYMENT STATUS OVERVIEW */}
      <div className="payments-overview-card">
        <div className="payments-overview-heading">
          <div>
            <h3>Payment Overview</h3>
            <p>
              Current transaction status summary
              {!overviewLoading &&
                ` · Last 7 days: ${sevenDaySummary.payments} payments · ${formatCurrency(sevenDaySummary.revenue)} revenue`}
            </p>
          </div>

          <div className="payments-overview-icon">
            <CreditCard size={21} />
          </div>
        </div>

        <div className="payments-overview-grid">
          <div className="overview-item success-overview">
            <div className="overview-icon success-overview-icon">
              <CheckCircle size={19} />
            </div>
            <div className="overview-item-content">
              <strong>
                {overviewLoading ? "..." : successfulCount}
              </strong>
              <span>Successful</span>
            </div>
            <span className="overview-item-indicator success-indicator" />
          </div>

          <div className="overview-item pending-overview">
            <div className="overview-icon pending-overview-icon">
              <Clock size={19} />
            </div>
            <div className="overview-item-content">
              <strong>
                {overviewLoading ? "..." : pendingCount}
              </strong>
              <span>Pending</span>
            </div>
            <span className="overview-item-indicator pending-indicator" />
          </div>

          <div className="overview-item failed-overview">
            <div className="overview-icon failed-overview-icon">
              <XCircle size={19} />
            </div>
            <div className="overview-item-content">
              <strong>
                {overviewLoading ? "..." : failedCount}
              </strong>
              <span>Failed</span>
            </div>
            <span className="overview-item-indicator failed-indicator" />
          </div>
        </div>
      </div>

      {/* TRANSACTIONS SECTION */}
      <div className="payments-table-card">
        <div className="payments-table-heading">
          <div>
            <h3>Recent Transactions</h3>
            <p>
              View and manage customer payment transactions.
            </p>
          </div>

          <span className="payments-record-count">
            {pagination.totalRecords} Records
          </span>
        </div>

        {/* FILTERS */}
        <div className="payments-filters">
          <div className="payments-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search payment, ride or customer..."
              value={search}
              onChange={(event) =>
                handleSearchChange(event.target.value)
              }
            />
          </div>

          <div className="payments-filter-control">
            <Filter size={15} />

            <select
              value={statusFilter}
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          <div className="payments-filter-control">
            <CreditCard size={15} />

            <select
              value={methodFilter}
              onChange={(event) =>
                handleMethodChange(event.target.value)
              }
            >
              <option value="All">All Methods</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="WALLET">Wallet</option>
              <option value="WALLET_TOPUP">Wallet Top-up</option>
              <option value="DRIVER_WALLET_TOPUP">
                Driver Wallet Top-up
              </option>
            </select>
          </div>

          <div className="payments-date-filter">
            <CalendarDays size={15} />

            <input
              type="date"
              value={dateFilter}
              onChange={(event) =>
                handleDateChange(event.target.value)
              }
            />
          </div>

          <button
            type="button"
            className="payments-reset-btn"
            onClick={resetFilters}
            title="Reset filters"
          >
            <RefreshCw size={15} />
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            style={{
              margin: "0 20px 15px",
              padding: "10px 12px",
              borderRadius: "6px",
              background: "#fff0f0",
              color: "#c64a4a",
              fontSize: "11px",
            }}
          >
            {error}
          </div>
        )}

        {/* TABLE */}
        <div className="payments-table-wrapper">
          <table className="payments-table">
            <thead>
              <tr>
                <th>PAYMENT ID</th>
                <th>CUSTOMER</th>
                <th>RIDE ID</th>
                <th>AMOUNT</th>
                <th>METHOD</th>
                <th>DATE & TIME</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {isInitialLoading ? (
                <tr>
                  <td colSpan="8">
                    <div className="payments-empty">
                      <LoaderCircle size={27} />
                      <strong>Loading payments...</strong>
                    </div>
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan="8">
                    <div className="payments-empty">
                      <LoaderCircle size={27} />
                      <strong>Updating payments...</strong>
                    </div>
                  </td>
                </tr>
              ) : payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>
                      <span className="payment-id">
                        {payment.id}
                      </span>
                      <small className="payment-transaction-id">
                        {payment.transactionId}
                      </small>
                    </td>

                    <td>
                      <div className="payment-customer">
                        <div className="payment-customer-avatar">
                          {payment.customer.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{payment.customer}</strong>
                          <small>{payment.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="payment-ride-id">
                        {payment.rideId}
                      </span>
                    </td>

                    <td>
                      <strong className="payment-amount">
                        {formatCurrency(payment.amount)}
                      </strong>
                    </td>

                    <td>
                      <span className="payment-method">
                        <CreditCard size={14} />
                        {payment.method}
                      </span>
                    </td>

                    <td>
                      <div className="payment-date">
                        <span>{formatDate(payment.date)}</span>
                        <small>{formatTime(payment.date)}</small>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`payment-status ${payment.status.toLowerCase()}`}
                      >
                        <span />
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="payment-view-btn"
                        onClick={() => openPaymentDetails(payment)}
                        title="View payment details"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="payments-empty">
                      <Receipt size={32} />
                      <strong>No payments found</strong>
                      <span>
                        Try changing your search or filters.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER / PAGINATION */}
        <div className="payments-table-footer">
          <span>
            Showing{" "}
            {payments.length === 0
              ? 0
              : (currentPage - 1) * limit + 1}
            {" "}to{" "}
            {(currentPage - 1) * limit + payments.length}
            {" "}of {pagination.totalRecords} transactions
          </span>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              marginTop: "10px",
            }}
          >
            <button
              type="button"
              onClick={goToPreviousPage}
              disabled={currentPage <= 1 || loading}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "6px 10px",
                border: "1px solid #e5eaf0",
                borderRadius: "5px",
                background: "#fff",
                color: "#526074",
                cursor:
                  currentPage <= 1 || loading
                    ? "not-allowed"
                    : "pointer",
                opacity: currentPage <= 1 ? 0.5 : 1,
              }}
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <span>
              Page {pagination.currentPage || currentPage} of{" "}
              {pagination.totalPages || 1}
            </span>

            <button
              type="button"
              onClick={goToNextPage}
              disabled={
                currentPage >= (pagination.totalPages || 1) ||
                loading
              }
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                padding: "6px 10px",
                border: "1px solid #e5eaf0",
                borderRadius: "5px",
                background: "#fff",
                color: "#526074",
                cursor:
                  currentPage >= (pagination.totalPages || 1) ||
                  loading
                    ? "not-allowed"
                    : "pointer",
                opacity:
                  currentPage >= (pagination.totalPages || 1)
                    ? 0.5
                    : 1,
              }}
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* PAYMENT DETAILS MODAL */}
      {selectedPayment && (
        <div
          className="payment-modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="payment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="payment-modal-header">
              <div>
                <h3>Payment Details</h3>
                <p>Transaction information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="payment-modal-amount">
              <span>Payment Amount</span>
              <strong>
                {formatCurrency(selectedPayment.amount)}
              </strong>

              <span
                className={`payment-status ${selectedPayment.status.toLowerCase()}`}
              >
                <span />
                {selectedPayment.status}
              </span>
            </div>

            {detailLoading ? (
              <div className="payments-empty">
                <LoaderCircle size={27} />
                <strong>Loading payment details...</strong>
              </div>
            ) : (
              <div className="payment-modal-details">
                <div>
                  <span>Payment ID</span>
                  <strong>{selectedPayment.id}</strong>
                </div>

                <div>
                  <span>Transaction ID</span>
                  <strong>{selectedPayment.transactionId}</strong>
                </div>

                <div>
                  <span>Ride ID</span>
                  <strong>{selectedPayment.rideId}</strong>
                </div>

                <div>
                  <span>Customer / Driver</span>
                  <strong>{selectedPayment.customer}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>—</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{selectedPayment.method}</strong>
                </div>

                <div>
                  <span>Payment Gateway</span>
                  <strong>
                    {selectedPayment.payment_gateway || "—"}
                  </strong>
                </div>

                <div>
                  <span>Currency</span>
                  <strong>{selectedPayment.currency || "INR"}</strong>
                </div>

                <div>
                  <span>Payment Date</span>
                  <strong>{formatDate(selectedPayment.date)}</strong>
                </div>

                <div>
                  <span>Payment Time</span>
                  <strong>{formatTime(selectedPayment.date)}</strong>
                </div>

                <div>
                  <span>Pickup Address</span>
                  <strong>
                    {selectedPayment.pickup_address || "—"}
                  </strong>
                </div>

                <div>
                  <span>Drop Address</span>
                  <strong>
                    {selectedPayment.drop_address || "—"}
                  </strong>
                </div>

                <div>
                  <span>Refund Amount</span>
                  <strong>
                    {formatCurrency(selectedPayment.refund_amount)}
                  </strong>
                </div>

                <div>
                  <span>Refund Status</span>
                  <strong>
                    {selectedPayment.refund_status || "—"}
                  </strong>
                </div>

                <div>
                  <span>Failure Reason</span>
                  <strong>
                    {selectedPayment.failure_reason ||
                      selectedPayment.failure_note ||
                      "—"}
                  </strong>
                </div>
              </div>
            )}

            <button
              type="button"
              className="payment-modal-close"
              onClick={() => setSelectedPayment(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default PaymentsPage;

