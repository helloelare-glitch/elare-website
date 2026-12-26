import { NextResponse } from "next/server";
import { dataClient, jsonError, requireAdmin } from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

/** Registered customers, optionally filtered to one product. */
export async function GET(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const productId = new URL(request.url).searchParams.get("product_id");
  const query = dataClient(result.auth.token)
    .from("product_registrations")
    .select(
      "id,unit_code,customer_id,full_name,purchase_date,registered_at,product_units(product_id,size,color,products(title,code))"
    )
    .order("registered_at", { ascending: false })
    .limit(1000);
  const { data, error } = await query;
  if (error) return jsonError(error.message, 500);
  const rows = (data ?? []).filter((row) => {
    if (!productId) return true;
    const unit = row.product_units as unknown as { product_id?: number } | null;
    return String(unit?.product_id) === productId;
  });
  return NextResponse.json({ registrations: rows });
}
