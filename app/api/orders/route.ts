import { NextResponse } from "next/server";
import {
  bearerToken,
  dataClient,
  isServerSupabaseConfigured,
  jsonError,
  requireUser,
} from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

/**
 * Persist a checkout order to the database (when configured) so admin
 * revenue/sales statistics reflect real orders. The checkout flow calls
 * /api/early-access/validate first and aborts on a 403, so ineligible
 * early-access items never reach this route from the storefront.
 */
export async function POST(request: Request) {
  if (!isServerSupabaseConfigured) {
    return NextResponse.json({ stored: false, reason: "not-configured" });
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) return jsonError("Order has no items.");
  const total = Number(body.total);
  if (!(total >= 0)) return jsonError("Invalid order total.");

  let userId: string | null = null;
  if (bearerToken(request)) {
    const result = await requireUser(request);
    if ("response" in result) return result.response;
    userId = result.auth.user.id;
  }
  const db = dataClient(bearerToken(request) || undefined);
  const { data, error } = await db
    .from("orders")
    .insert({
      user_id: userId,
      order_code: String(body.orderId || "") || null,
      items,
      total,
      status: "confirmed",
      payment_method: String(body.payment || "cod"),
      payment_status: body.payment === "cod" ? "pending" : "pending",
      customer: (body.customer as Record<string, unknown>) || {},
    })
    .select("id,order_code")
    .single();
  if (error) {
    // Never block the customer's local order confirmation on stats storage.
    return NextResponse.json({ stored: false, reason: error.message });
  }
  return NextResponse.json({ stored: true, order: data }, { status: 201 });
}
