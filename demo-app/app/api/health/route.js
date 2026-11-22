import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Used by the pipeline and by people to check that a release is up.
// Reports the running version so a rollback can be confirmed.
export async function GET() {
  const version = process.env.APP_VERSION ?? "dev";
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", version, database: "ok" });
  } catch {
    return NextResponse.json({ status: "error", version, database: "unreachable" }, { status: 503 });
  }
}
