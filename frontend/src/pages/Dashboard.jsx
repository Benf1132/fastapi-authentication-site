import React from "react";
import { useAuth } from "../auth/AuthProvider";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2 className="h1">Dashboard</h2>
      <p className="sub">Your profile info.</p>

      <div className="grid2">
        <div className="card">
          <div className="muted">Name</div>
          <div>{user.first_name} {user.last_name}</div>
        </div>

        <div className="card">
          <div className="muted">Role</div>
          <div><span className="badge">{user.role}</span></div>
        </div>

        <div className="card">
          <div className="muted">Email</div>
          <div>{user.email}</div>
        </div>

        <div className="card">
          <div className="muted">Phone</div>
          <div>{user.phone_number}</div>
        </div>
      </div>
    </div>
  );
}
