import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

function NavBtn({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `navBtn ${isActive ? "navBtnActive" : ""}`}
    >
      {children}
    </NavLink>
  );
}

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const nav = useNavigate();

  async function onLogout() {
    try {
      await logout();
    } finally {
      nav("/login");
    }
  }

  return (
    <header className="nav">
      <div className="navInner">
        <Link className="brand" to={user ? "/home" : "/"}>
          Auth Demo
        </Link>

        <div className="navLinks">
          {loading ? null : user ? (
            <>
              <NavBtn to="/home">Home</NavBtn>
              <NavBtn to="/dashboard">Dashboard</NavBtn>
              {user.role === "admin" && <NavBtn to="/admin">Admin</NavBtn>}
            </>
          ) : (
            <>
              <NavBtn to="/login">Login</NavBtn>
              <Link className="btn btnPrimary" to="/register">
                Register
              </Link>
            </>
          )}
        </div>

        <div className="spacer" />

        {loading ? (
          <div className="pill">Checking session…</div>
        ) : user ? (
          <>
            <div className="pill">
              {user.email} <span className="pillDot">•</span> {user.role}
            </div>
            <button className="btn btnGhost" onClick={onLogout}>
              Logout
            </button>
          </>
        ) : null}
      </div>
    </header>
  );
}
