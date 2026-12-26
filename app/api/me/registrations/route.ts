import { NextResponse } from "next/server";
import { dataClient, jsonError, requireUser } from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  const { data, error } = await dataClient(result.auth.token)
    .from("product_registrations")
    .select(
      "id,unit_code,customer_id,full_name,purchase_date,purchase_date_source,registered_at,product_units(size,color,status,products(title,code,slug,images,material,manufacturing_date,price,discount_price))"
    )
    .eq("user_id", result.auth.user.id)
    .order("registered_at", { ascending: false });
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ registrations: data ?? [] });
}
