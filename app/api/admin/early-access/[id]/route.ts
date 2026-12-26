import { NextResponse } from "next/server";
import { dataClient, jsonError, requireAdmin } from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/early-access/[id]">
) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const key of [
    "starts_at", "ends_at", "eligible_tiers", "discount_percent",
    "premier_priority_hours", "is_enabled",
  ]) {
    if (key in body) patch[key] = body[key];
  }
  patch.updated_at = new Date().toISOString();
  const { data, error } = await dataClient(result.auth.token)
    .from("early_access_products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ earlyAccess: data });
}

export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/admin/early-access/[id]">
) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { id } = await ctx.params;
  const { error } = await dataClient(result.auth.token)
    .from("early_access_products")
    .delete()
    .eq("id", id);
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ deleted: true });
}
