import { prisma } from "@/lib/db";

export const request = {
  cookies: new Map<string, string>(),
  headers: new Headers(),
};

export function form(fields: Record<string, string | number>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.set(name, String(value));
  return formData;
}

export function signInAsAdmin() {
  request.headers.set("authorization", `Basic ${btoa("admin:admin")}`);
}

export async function stockOf(slug: string) {
  const product = await prisma.product.findUniqueOrThrow({ where: { slug } });
  return product.stock;
}
