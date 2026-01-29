import React from "react";
import { useAuth } from "../auth/AuthProvider";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="card">
      <h2 className="h1">Home</h2>
      <p className="sub">Welcome back, {user.first_name}. This is the signed-in home page placeholder.</p>
    </div>
  );
}
