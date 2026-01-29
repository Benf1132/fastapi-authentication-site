import React from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export default function Landing() {
  const { user, loading } = useAuth();
  if (loading) return <div className="pageLoading">Loading…</div>;
  if (user) return <Navigate to="/home" replace />;

  return (
    <div className="card">
      <h2 className="h1">Welcome</h2>
      <p className="sub">
        Cookie auth (access + refresh) + CSRF + role-based admin routing.
        Use this as your template for your real commerce app.
      </p>

      <div className="actionsRow">
        <Link className="btn btnPrimary" to="/login">Login</Link>
        <Link className="btn btnGhost" to="/register">Create account</Link>
      </div>
    </div>
  );
}
