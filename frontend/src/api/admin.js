import { apiFetch } from "./client";

export function adminDashboard() {
  return apiFetch("/admin/dashboard");
}

export function listUsers() {
  return apiFetch("/admin/users");
}

export function promoteUser(userId) {
  return apiFetch(`/admin/users/${userId}/promote`, { method: "POST" });
}

export function demoteUser(userId) {
  return apiFetch(`/admin/users/${userId}/demote`, { method: "POST" });
}
