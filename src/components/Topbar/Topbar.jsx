import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  ShieldCheck,
  CreditCard,
  Clock,
  IndianRupee,
} from "lucide-react";

import {
  adminApi,
  clearAdminSession,
  getAdminProfile,
  getAdminToken,
} from "../../services/api";
import "../../styles/Topbar.css";

function Topbar() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [alerts, setAlerts] = useState(null);
  const navigate = useNavigate();

  const adminProfile = getAdminProfile();
  const displayName = adminProfile?.full_name || "Admin";
  const displayRole = adminProfile?.role || "Super Admin";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    adminApi
      .getDashboardAlerts(token)
      .then((res) => {
        if (res?.success) setAlerts(res.data || null);
      })
      .catch(() => {});
  }, []);

  const alertItems = [
    {
      key: "pending_kyc",
      title: "Pending KYC",
      count: alerts?.pending_kyc?.count ?? 0,
      to: "/driver-kyc",
      Icon: ShieldCheck,
    },
    {
      key: "payment_disputes",
      title: "Payment Disputes",
      count: alerts?.payment_disputes?.count ?? 0,
      to: "/payments",
      Icon: CreditCard,
    },
    {
      key: "stuck_rides",
      title: "Stuck Rides",
      count: alerts?.stuck_rides?.count ?? 0,
      to: "/ride-requests",
      Icon: Clock,
    },
    {
      key: "pending_payouts",
      title: "Driver Wallets",
      count: alerts?.pending_payouts?.count ?? 0,
      to: "/wallets",
      Icon: IndianRupee,
    },
  ];

  const totalAlerts = alertItems.reduce((sum, a) => sum + Number(a.count || 0), 0);

  function handleLogout() {
    clearAdminSession();
    navigate("/login", { replace: true });
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/trip-management?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="topbar">
      <form className="topbar-search" onSubmit={handleSearchSubmit}>
        <Search size={15} />

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search ride ID, customer, driver & press Enter..."
          aria-label="Search Buddy Ride admin panel"
        />

        <span className="search-shortcut">↵</span>
      </form>

      <div className="topbar-right">
        <div className="admin-profile-wrapper">
          <button
            type="button"
            className="notification-button"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
          >
            <Bell size={17} />
            {totalAlerts > 0 && (
              <span className="notification-count">{totalAlerts}</span>
            )}
          </button>

          {notifOpen && (
            <div className="admin-profile-menu" style={{ minWidth: 230, right: 0 }}>
              {alertItems.map(({ key, title, count, to, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate(to);
                  }}
                  style={{ justifyContent: "space-between", width: "100%" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Icon size={15} />
                    <span>{title}</span>
                  </span>
                  <strong>{count}</strong>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="admin-profile-wrapper">
          <button
            type="button"
            className="admin-profile"
            aria-expanded={profileOpen}
            aria-label="Admin profile menu"
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotifOpen(false);
            }}
          >
            <div className="admin-avatar">{avatarLetter}</div>

            <div className="admin-info">
              <h4>{displayName}</h4>
              <span>{displayRole}</span>
            </div>

            <ChevronDown className="admin-chevron" size={14} />
          </button>

          {profileOpen && (
            <div className="admin-profile-menu">
              <button type="button" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
