import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Stethoscope, History, User, LogOut, Menu, X, ShieldAlert,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/predict", label: "New Prediction", icon: Stethoscope },
  { to: "/history", label: "History", icon: History },
  { to: "/profile", label: "Profile", icon: User },
];

function NavItems({ onNavigate }) {
  return (
    <nav className="sidebar-nav" style={{ marginTop: 0 }}>
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
        >
          <Icon />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function BrandMark() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <ShieldAlert />
      </div>
      <div>
        <p className="brand-title">Typhoid Demo</p>
        <p className="brand-subtitle">Synthetic · research only</p>
      </div>
    </div>
  );
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = async () => {
    await logout();
    toast.success("Signed out.");
    navigate("/login", { replace: true });
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <BrandMark />
        <div style={{ marginTop: 32, flex: 1 }}>
          <NavItems />
        </div>
        <div className="sidebar-user">
          <p className="sidebar-user-name">{user?.name || "User"}</p>
          <p className="sidebar-user-email">{user?.email}</p>
          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <LogOut />
            Sign out
          </button>
        </div>
      </aside>

      <header className="mobile-header">
        <BrandMark />
        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </button>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer-overlay">
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMobileOpen(false)}
          />
          <div className="mobile-drawer">
            <div className="mobile-drawer-header">
              <BrandMark />
              <button
                type="button"
                className="mobile-toggle"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X />
              </button>
            </div>
            <div className="mobile-drawer-nav">
              <NavItems onNavigate={() => setMobileOpen(false)} />
            </div>
            <button
              type="button"
              className="mobile-drawer-logout"
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
            >
              <LogOut />
              Sign out
            </button>
          </div>
        </div>
      )}

      <main className="main">
        <div className="main-inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
}