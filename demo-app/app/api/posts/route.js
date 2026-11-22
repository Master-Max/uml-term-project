import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validatePost } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json(posts);
}

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ errors: { form: "Request body must be JSON." } }, { status: 400 });
  }

  const result = validatePost(input);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  const post = await prisma.post.create({ data: result.data });
  return NextResponse.json(post, { status: 201 });
}
