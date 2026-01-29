import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api/users";
import { useAuth } from "../auth/AuthProvider";

export default function Register() {
  const nav = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    phone_number: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "US",
  });

  const [err, setErr] = useState("");

  function setField(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      await registerUser(form);
      await login(form.email, form.password);
      nav("/home");
    } catch (error) {
      setErr(error.message);
    }
  }

  return (
    <div className="formWrap">
      <div className="card">
        <h2 className="h1">Create account</h2>
        <p className="sub">Fill in your info to register.</p>

        <form className="form" onSubmit={onSubmit}>
          <div className="grid2">
            <label className="label">
              First name
              <input className="input" value={form.first_name} onChange={(e) => setField("first_name", e.target.value)} />
            </label>

            <label className="label">
              Last name
              <input className="input" value={form.last_name} onChange={(e) => setField("last_name", e.target.value)} />
            </label>
          </div>

          <label className="label">
            Email
            <input className="input" value={form.email} onChange={(e) => setField("email", e.target.value)} />
          </label>

          <label className="label">
            Password (min 8)
            <input className="input" type="password" value={form.password} onChange={(e) => setField("password", e.target.value)} />
          </label>

          <label className="label">
            Phone number
            <input className="input" value={form.phone_number} onChange={(e) => setField("phone_number", e.target.value)} />
          </label>

          <label className="label">
            Address line 1
            <input className="input" value={form.address_line1} onChange={(e) => setField("address_line1", e.target.value)} />
          </label>

          <label className="label">
            Address line 2 (optional)
            <input className="input" value={form.address_line2} onChange={(e) => setField("address_line2", e.target.value)} />
          </label>

          <div className="grid3CityStateZip">
            <label className="label">
              City
              <input className="input" value={form.city} onChange={(e) => setField("city", e.target.value)} />
            </label>

            <label className="label">
              State
              <input className="input" value={form.state} onChange={(e) => setField("state", e.target.value.toUpperCase())} />
            </label>

            <label className="label">
              Postal code
              <input className="input" value={form.postal_code} onChange={(e) => setField("postal_code", e.target.value)} />
            </label>
          </div>

          <label className="label">
            Country
            <input className="input" value={form.country} onChange={(e) => setField("country", e.target.value.toUpperCase())} />
          </label>

          {err && <div className="err">{err}</div>}

          <button className="btn btnPrimary fullWidth" type="submit">
            Create account
          </button>
        </form>

        <p className="muted">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
