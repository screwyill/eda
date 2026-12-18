import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { planners } from "@/db/schema";
import { schema } from "../../model";
import { z } from "zod";
export async function GET(req: NextRequest) {
  const id = z.uuid().safeParse(req.cookies.get("planner")?.value).data;
  const data = id
    ? (await db.select().from(planners).where(eq(planners.id, id)))[0]?.data
    : null;
  const res = NextResponse.json(data ?? null, {
    headers: { "Cache-Control": "private, no-store" },
  });
  res.cookies.set("planner", id || crypto.randomUUID(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 31536000,
    path: "/",
  });
  return res;
}
export async function PUT(req: NextRequest) {
  const id = z.uuid().safeParse(req.cookies.get("planner")?.value).data;
  if (!id || !req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const data = parsed.data;
  await db
    .insert(planners)
    .values({ id, data })
    .onConflictDoUpdate({
      target: planners.id,
      set: { data, updated: new Date() },
    });
  return new Response(null, { status: 204 });
}
