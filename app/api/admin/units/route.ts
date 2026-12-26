import { NextResponse } from "next/server";
import { dataClient, jsonError, requireAdmin } from "@/lib/server/supabaseServer";
import { unitCodePrefix } from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

/** List physical units (QR codes), optionally for one product. */
export async function GET(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const productId = new URL(request.url).searchParams.get("product_id");
  let query = dataClient(result.auth.token)
    .from("product_units")
    .select(
      "id,code,product_id,size,color,status,registered_at,created_at,products(title,code,slug,images)"
    )
    .order("code", { ascending: true })
    .limit(1000);
  if (productId) query = query.eq("product_id", productId);
  const { data, error } = await query;
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ units: data ?? [] });
}

/** Generate N new physical units with unique QR codes for a product. */
export async function POST(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const productId = Number(body.product_id);
  const quantity = Math.floor(Number(body.quantity) || 0);
  if (!productId) return jsonError("product_id is required.");
  if (quantity < 1 || quantity > 500)
    return jsonError("Quantity must be between 1 and 500.");
  const db = dataClient(result.auth.token);
  const { data: product, error: productError } = await db
    .from("products")
    .select("id,code,sizes,colors")
    .eq("id", productId)
    .single();
  if (productError || !product) return jsonError("Product not found.", 404);
  const { data, error } = await db.rpc("generate_product_units", {
    p_product_id: productId,
    p_prefix: unitCodePrefix(String(body.prefix || product.code)),
    p_quantity: quantity,
    p_size: String(body.size || product.sizes?.[0] || ""),
    p_color: String(body.color || product.colors?.[0] || ""),
  });
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ units: data ?? [] }, { status: 201 });
}
