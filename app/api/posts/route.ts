import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export async function GET() {
  try {
    const posts = await prisma.posts.findMany({
      orderBy: { created_at: "desc" },
      include: {
        profiles: true,
        _count: { select: { likes: true, comments: true } },
      },
      take: 50,
    });
    return NextResponse.json(posts);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { content, image_url, category } = await req.json();
    if (!content) return NextResponse.json({ error: "Content required" }, { status: 400 });

    const created = await prisma.posts.create({
      data: {
        author: user.id,
        content,
        image_url: image_url ?? null,
        category: category ?? "general",
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
