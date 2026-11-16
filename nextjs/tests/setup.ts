import { beforeEach, vi } from "vitest";
import { seed } from "@/lib/seed";
import { request } from "./helpers";

vi.mock("next/headers", async () => {
  const { request } = await import("./helpers");
  return {
    cookies: async () => ({
      get: (name: string) => {
        const value = request.cookies.get(name);
        return value === undefined ? undefined : { name, value };
      },
      set: (name: string, value: string) => request.cookies.set(name, value),
      delete: (name: string) => request.cookies.delete(name),
    }),
    headers: async () => request.headers,
  };
});

vi.mock("next/cache", () => ({ refresh: vi.fn() }));

beforeEach(async () => {
  request.cookies.clear();
  request.headers = new Headers();
  await seed();
});
