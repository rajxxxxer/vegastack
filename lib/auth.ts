// lib/auth.ts
import jwt from "jsonwebtoken";
import { supabaseAdmin } from "./supabase";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";

export function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch (e) {
    return null;
  }
}

// get token from Authorization header "Bearer ..." or cookie "token"
export async function getUserFromRequest(req: Request) {
  // try Authorization header first
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : auth || "";

  if (token) {
    // if it's our JWT, verify
    const payload = verifyToken(token);
    if (payload) return payload;
    // if not our JWT, try supabase getUser (access token)
    try {
      const { data } = await supabaseAdmin.auth.getUser(token);
      if (data?.user) return { id: data.user.id, email: data.user.email };
    } catch {
      return null;
    }
  }

  return null;
}
