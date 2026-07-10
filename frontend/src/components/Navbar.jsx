import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListChecks,
  FileText,
  Search,
  Activity,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  if (!user) return null;

  const initials = (user.name || "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" />
        Vault
      </div>

      <nav className="side-nav">
        {isAdmin ? (
          <>
            <NavLink to="/admin" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <LayoutDashboard size={17} /> Overview
            </NavLink>
            <NavLink to="/tasks" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <ListChecks size={17} /> Tasks
            </NavLink>
            <NavLink to="/documents" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <FileText size={17} /> Documents
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <Search size={17} /> Search
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/user" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <LayoutDashboard size={17} /> Overview
            </NavLink>
            <NavLink to="/tasks" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <ListChecks size={17} /> My Tasks
            </NavLink>
            <NavLink to="/search" className={({ isActive }) => `side-link${isActive ? " active" : ""}`}>
              <Search size={17} /> Search
            </NavLink>
          </>
        )}
      </nav>

      <div className="side-foot">
        <div className="side-user">
          <div className="side-avatar">{initials}</div>
          <div className="side-user-meta">
            <div className="side-user-name">{user.name}</div>
            <div className="side-user-role">{user.role_name}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <LogOut size={16} /> Log out
        </button>
      </div>
    </aside>
  );
}
