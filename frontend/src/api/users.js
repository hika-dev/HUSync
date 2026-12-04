import { request } from "./client";

export function getMe(options) {
  return request("/users/me", options);
}
