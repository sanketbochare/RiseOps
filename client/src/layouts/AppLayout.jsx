import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Server, ArrowLeftRight, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./AppLayout.css";

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <span className="brand-dot" />
            RiseOps
          </div>

          <nav className="sidebar-nav">
            <NavLink to="/" end className="nav-link">
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            <NavLink to="/services" className="nav-link">
              <Server size={16} /> Services
            </NavLink>
            <NavLink to="/handoffs" className="nav-link">
              <ArrowLeftRight size={16} /> Handoffs
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-meta">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
          <button className="logout-btn" onClick={logout}>
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      <main className="app-main">
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}