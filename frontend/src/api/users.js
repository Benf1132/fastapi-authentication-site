import { apiFetch } from "./client";

export function registerUser(payload) {
  return apiFetch("/users/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function me() {
  return apiFetch("/users/me");
}
