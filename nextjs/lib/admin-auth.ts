import { headers } from "next/headers";

export function isAdmin(authorization: string | null) {
  const password = process.env.ADMIN_PASSWORD ?? "admin";
  return authorization === `Basic ${btoa(`admin:${password}`)}`;
}

export async function requireAdmin() {
  if (!isAdmin((await headers()).get("authorization"))) throw new Error("Unauthorized");
}
