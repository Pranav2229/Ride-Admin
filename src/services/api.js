const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? "https://swamitech-rideapi.duckdns.org/api/general"
    : "https://swamitech-rideapi.duckdns.org/api/general")
).replace(/\/+$/, "");

export function getAdminToken() {
  return (
    localStorage.getItem("accessToken") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("accessToken") ||
    sessionStorage.getItem("adminToken") ||
    null
  );
}

export function getAdminProfile() {
  try {
    const raw =
      localStorage.getItem("adminProfile") ||
      sessionStorage.getItem("adminProfile");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getAdminRole() {
  return String(getAdminProfile()?.role || "ADMIN").trim().toUpperCase();
}

export function isSuperAdmin() {
  return getAdminRole() === "SUPER_ADMIN";
}

export function clearAdminSession() {
  const keys = [
    "accessToken",
    "refreshToken",
    "adminToken",
    "adminAuthenticated",
    "loginRole",
    "adminProfile",
  ];
  keys.forEach((k) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
}

async function tryRefreshAdminToken() {
  const isLocal = localStorage.getItem("adminAuthenticated") === "true";
  const storage = isLocal ? localStorage : sessionStorage;
  const refreshToken =
    localStorage.getItem("refreshToken") ||
    sessionStorage.getItem("refreshToken");

  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/admin/refresh_token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const newAccess = json?.data?.accessToken;
    if (newAccess) {
      storage.setItem("accessToken", newAccess);
      if (json?.data?.admin) {
        storage.setItem("adminProfile", JSON.stringify(json.data.admin));
      }
      return newAccess;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest(
  endpoint,
  { method = "GET", body, token, headers = {}, _retried = false } = {}
) {
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  const authToken = token || getAdminToken();

  const response = await fetch(`${API_BASE_URL}/${cleanEndpoint}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (
    response.status === 401 &&
    !_retried &&
    !cleanEndpoint.startsWith("admin/login") &&
    !cleanEndpoint.startsWith("admin/refresh_token")
  ) {
    const refreshed = await tryRefreshAdminToken();
    if (refreshed) {
      return apiRequest(endpoint, {
        method,
        body,
        token: refreshed,
        headers,
        _retried: true,
      });
    }
    clearAdminSession();
    if (window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null
        ? data.message || data.error
        : data;
    throw new Error(message || `API request failed (${response.status})`);
  }

  return data;
}

export const adminApi = {
  // AUTH
  login: (credentials) =>
    apiRequest("admin/login", { method: "POST", body: credentials }),

  getProfile: (token) => apiRequest("admin/me", { token }),

  changePassword: (token, body) =>
    apiRequest("admin/change-password", { method: "POST", token, body }),

  getAuditLogs: (token, limit = 50) =>
    apiRequest(`admin/audit-logs?limit=${limit}`, { token }),

  // DASHBOARD
  getDashboardOverview: (token, days = 7) =>
    apiRequest(`admin/dashboard/overview?days=${days}`, { token }),

  getDashboardAlerts: (token) =>
    apiRequest("admin/dashboard/alerts", { token }),

  // DRIVER KYC
  getKycStats: (token) => apiRequest("admin/drivers/kyc-stats", { token }),

  getKycList: (
    token,
    { status = "PENDING", search = "", limit = 100, offset = 0 } = {}
  ) => {
    const params = new URLSearchParams({
      status,
      limit: String(limit),
      offset: String(offset),
    });
    if (search) params.set("search", search);
    return apiRequest(`admin/drivers/kyc-list?${params.toString()}`, { token });
  },

  getKycDetail: (token, driverId) =>
    apiRequest(`admin/drivers/${driverId}/kyc`, { token }),

  approveKyc: (token, driverId) =>
    apiRequest(`admin/drivers/${driverId}/kyc/approve`, {
      method: "POST",
      token,
    }),

  rejectKyc: (token, driverId, reason) =>
    apiRequest(`admin/drivers/${driverId}/kyc/reject`, {
      method: "POST",
      token,
      body: { reason },
    }),

  updateKycSection: (token, driverId, section, status, reason) =>
    apiRequest(`admin/drivers/${driverId}/kyc/section/${section}/status`, {
      method: "POST",
      token,
      body: { status, reason },
    }),

  // DOCUMENTS
  getDocumentsList: (token, { filter = "ALL", search = "" } = {}) => {
    const params = new URLSearchParams({ filter });
    if (search) params.set("search", search);
    return apiRequest(`admin/drivers/documents-list?${params.toString()}`, {
      token,
    });
  },

  getDriverDocuments: (token, driverId) =>
    apiRequest(`admin/drivers/${driverId}/documents`, { token }),

  updateDocumentStatus: (token, driverId, documentKey, status, reason) =>
    apiRequest(`admin/drivers/${driverId}/documents/${documentKey}/status`, {
      method: "POST",
      token,
      body: { status, reason },
    }),

  // CUSTOMERS & DRIVERS
  getCustomers: (token, { search = "" } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    return apiRequest(`admin/customers?${params.toString()}`, { token });
  },

  toggleCustomerBlock: (token, customerId, isBlocked) =>
    apiRequest(`admin/customers/${customerId}/block`, {
      method: "POST",
      token,
      body: { is_blocked: isBlocked },
    }),

  getDrivers: (token, { search = "" } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    return apiRequest(`admin/drivers?${params.toString()}`, { token });
  },

  toggleDriverBlock: (token, driverId, isBlocked) =>
    apiRequest(`admin/drivers/${driverId}/block`, {
      method: "POST",
      token,
      body: { is_blocked: isBlocked },
    }),

  // PAYMENTS, DISPUTES & WALLETS
  getPayments: (
    token,
    { status = "ALL", method = "ALL", search = "", from = "", to = "", limit = 100, offset = 0 } = {}
  ) => {
    const params = new URLSearchParams({
      status,
      method,
      limit: String(limit),
      offset: String(offset),
    });
    if (search) params.set("search", search);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return apiRequest(`admin/payments?${params.toString()}`, { token });
  },

  getPaymentDisputes: (token) =>
    apiRequest("admin/payment-disputes", { token }),

  resolvePaymentDispute: (token, rideId, body) =>
    apiRequest(`admin/rides/${rideId}/resolve-payment`, {
      method: "POST",
      token,
      body,
    }),

  getWallets: (token, search = "") => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    return apiRequest(`admin/wallets?${params.toString()}`, { token });
  },

  adjustWallet: (token, body) =>
    apiRequest("admin/wallets/adjust", { method: "POST", token, body }),

  // RIDES & LIVE OPERATIONS
  getRides: (
    token,
    { status = "ALL", payment_method = "ALL", payment_status = "ALL", search = "", from = "", to = "", limit = 100, offset = 0 } = {}
  ) => {
    const params = new URLSearchParams({
      status,
      payment_method,
      payment_status,
      limit: String(limit),
      offset: String(offset),
    });
    if (search) params.set("search", search);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return apiRequest(`admin/rides?${params.toString()}`, { token });
  },

  getRideDetail: (token, rideId) =>
    apiRequest(`admin/rides/${rideId}`, { token }),

  forceCancelRide: (token, rideId, reason) =>
    apiRequest(`admin/rides/${rideId}/cancel`, {
      method: "POST",
      token,
      body: { reason },
    }),

  getLiveMap: (token) => apiRequest("admin/live-map", { token }),

  getSosAlerts: (token) => apiRequest("admin/sos-alerts", { token }),

  // VEHICLES
  getVehicles: (token, { search = "", type = "ALL", status = "ALL" } = {}) => {
    const params = new URLSearchParams({ type, status });
    if (search) params.set("search", search);
    return apiRequest(`admin/vehicles?${params.toString()}`, { token });
  },

  verifyVehicle: (token, vehicleId, status, reason = null) =>
    apiRequest(`admin/vehicles/${vehicleId}/verify`, {
      method: "POST",
      token,
      body: { status, reason },
    }),

  // REPORTS
  getReports: (token, { from = "", to = "" } = {}) => {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return apiRequest(`admin/reports?${params.toString()}`, { token });
  },

  // FARE RULES, COMMISSION RULES & OFFERS
  getFareRules: (token) => apiRequest("admin/fare-rules", { token }),

  updateFareRule: (token, id, body) =>
    apiRequest(`admin/fare-rules/${id}`, { method: "PUT", token, body }),

  getCommissionRules: (token) => apiRequest("admin/commission-rules", { token }),

  updateCommissionRule: (token, id, body) =>
    apiRequest(`admin/commission-rules/${id}`, { method: "PUT", token, body }),

  getOffers: (token) => apiRequest("admin/offers", { token }),

  createOffer: (token, body) =>
    apiRequest("admin/offers", { method: "POST", token, body }),

  toggleOffer: (token, id) =>
    apiRequest(`admin/offers/${id}/toggle`, { method: "POST", token }),
};
