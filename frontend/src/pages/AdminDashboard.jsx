import React, { useEffect, useState } from "react";
import { listUsers, promoteUser, demoteUser } from "../api/admin";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setErr("");
    try {
      const data = await listUsers();
      setUsers(data);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onPromote(id) {
    setBusyId(id);
    try {
      await promoteUser(id);
      await load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusyId(null);
    }
  }

  async function onDemote(id) {
    setBusyId(id);
    try {
      await demoteUser(id);
      await load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="card">
      <h2 className="h1">Admin</h2>
      <p className="sub">Promote or demote users.</p>

      {err && <div className="err">{err}</div>}

      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              <th className="th">ID</th>
              <th className="th">Email</th>
              <th className="th">Role</th>
              <th className="th">Phone</th>
              <th className="th">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr className="tr" key={u.id}>
                <td className="td">{u.id}</td>
                <td className="td">{u.email}</td>
                <td className="td"><span className="badge">{u.role}</span></td>
                <td className="td">{u.phone_number}</td>
                <td className="td">
                  {u.role === "user" ? (
                    <button
                      className="btn btnPrimary"
                      onClick={() => onPromote(u.id)}
                      disabled={busyId === u.id}
                    >
                      {busyId === u.id ? "Working..." : "Promote"}
                    </button>
                  ) : (
                    <button
                      className="btn btnDanger"
                      onClick={() => onDemote(u.id)}
                      disabled={busyId === u.id}
                    >
                      {busyId === u.id ? "Working..." : "Demote"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
