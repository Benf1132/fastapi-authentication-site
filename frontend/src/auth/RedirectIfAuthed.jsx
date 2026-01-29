import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export default function RedirectIfAuthed() {
  const { user, loading } = useAuth();
  if (loading) return <div className="pageLoading">Loading…</div>;
  if (user) return <Navigate to="/home" replace />;
  return <Outlet />;
}
