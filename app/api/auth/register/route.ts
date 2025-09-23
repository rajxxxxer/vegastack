import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password, username, full_name } = await req.json();

    if (!email || !password || !username) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // 1. Create Supabase user
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    const user = data.user;
    if (!user?.id) return NextResponse.json({ error: "Failed to create user" }, { status: 500 });

    // 2. Create profile row
    await prisma.profiles.create({
      data: {
        id: user.id,
        username,
        full_name: full_name ?? null,
      },
    });

    return NextResponse.json({ ok: true, id: user.id }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
