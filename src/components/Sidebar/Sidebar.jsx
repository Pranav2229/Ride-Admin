import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  UserRound,
  ShieldCheck,
  Files,
  Radio,
  BellRing,
  Route,
  History,
  CarFront,
  CreditCard,
  Wallet,
  TicketPercent,
  ChartColumnIncreasing,
  Settings,
} from "lucide-react";

import { getAdminRole } from "../../services/api";
import "../../styles/Sidebar.css";

function Sidebar() {
  const role = getAdminRole();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Live Rides", path: "/live-rides", icon: Radio },
    { name: "Ride Requests", path: "/ride-requests", icon: BellRing },
    { name: "Trip Management", path: "/trip-management", icon: Route },
    { name: "Ride History", path: "/ride-history", icon: History },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Drivers", path: "/drivers", icon: UserRound },
    { name: "Driver KYC", path: "/driver-kyc", icon: ShieldCheck },
    { name: "Driver Documents", path: "/driver-documents", icon: Files },
    { name: "Vehicles", path: "/vehicles", icon: CarFront },
    { name: "Payments", path: "/payments", icon: CreditCard, roles: ["SUPER_ADMIN"] },
    { name: "Wallets & Payouts", path: "/wallets", icon: Wallet, roles: ["SUPER_ADMIN"] },
    { name: "Offers & Coupons", path: "/offers", icon: TicketPercent, roles: ["SUPER_ADMIN"] },
    { name: "Revenue & Reports", path: "/reports", icon: ChartColumnIncreasing, roles: ["SUPER_ADMIN"] },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const visibleMenuItems = menuItems.filter(
    (item) => !item.roles || item.roles.includes(role)
  );

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-logo">
        <div className="logo-pin">
          <img
            src="/buddyride-logo.png"
            alt="Buddy Ride"
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              objectFit: "cover",
              background: "#ffffff",
              padding: 2,
            }}
          />
        </div>

        <div className="logo-text">
          <h1>Buddy Ride</h1>
          <p>ADMIN PANEL</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">MAIN MENU</div>

        {visibleMenuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              title={item.name}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? "active" : ""}`
              }
            >
              <Icon
                className="sidebar-item-icon"
                size={17}
                strokeWidth={2.2}
              />

              <span className="sidebar-item-text">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-line" />

        <div className="sidebar-footer-brand">
          <div className="sidebar-footer-pin">
            <img
              src="/buddyride-logo.png"
              alt="Buddy Ride"
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                objectFit: "cover",
                background: "#ffffff",
                padding: 1,
              }}
            />
          </div>

          <div>
            <p className="sidebar-footer-title">Buddy Ride</p>
            <p className="sidebar-footer-subtitle">Admin Dashboard</p>
          </div>
        </div>

        <p className="sidebar-copyright">© 2026 Buddy Ride</p>
      </div>
    </aside>
  );
}

export default Sidebar;
