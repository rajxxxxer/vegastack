// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

declare global {
  // ❌ old: var __prisma?: PrismaClient;
  // ✅ new:
  // use NodeJS.GlobalThis to avoid "any" type
  // This makes __prisma strongly typed
  var __prisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__prisma ||
  new PrismaClient({
    log: ["query", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}
