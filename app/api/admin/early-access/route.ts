import { NextResponse } from "next/server";
import { dataClient, jsonError, requireAdmin } from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { data, error } = await dataClient(result.auth.token)
    .from("early_access_products")
    .select("*,products(title,code,slug,images,price,discount_price)")
    .order("starts_at", { ascending: false });
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ earlyAccess: data ?? [] });
}

export async function POST(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const tiers = Array.isArray(body.eligible_tiers)
    ? body.eligible_tiers.map(String).filter((t) => ["elite", "premier"].includes(t))
    : [];
  const row = {
    product_id: Number(body.product_id),
    starts_at: String(body.starts_at || ""),
    ends_at: String(body.ends_at || ""),
    eligible_tiers: tiers,
    discount_percent: Math.min(90, Math.max(0, Number(body.discount_percent) || 0)),
    premier_priority_hours: Math.max(
      0,
      Math.floor(Number(body.premier_priority_hours) || 0)
    ),
    is_enabled: body.is_enabled !== false,
  };
  if (!row.product_id) return jsonError("Select a product.");
  if (!row.starts_at || !row.ends_at || row.ends_at <= row.starts_at)
    return jsonError("End date must be after the start date.");
  if (!tiers.length) return jsonError("Select at least one eligible tier (Elite/Premier).");
  const { data, error } = await dataClient(result.auth.token)
    .from("early_access_products")
    .insert(row)
    .select("*")
    .single();
  if (error) return jsonError(error.message, 409);
  return NextResponse.json({ earlyAccess: data }, { status: 201 });
}
