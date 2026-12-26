import { NextResponse } from "next/server";
import {
  anonClient,
  isServerSupabaseConfigured,
  jsonError,
  requireUser,
  userClient,
} from "@/lib/server/supabaseServer";
import {
  isValidUnitCode,
  normalizeUnitCode,
  validateRegistrationInput,
} from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

/** Public: what product does this QR code belong to, and is it taken? */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/register/[code]">
) {
  const { code: raw } = await ctx.params;
  const code = normalizeUnitCode(decodeURIComponent(raw));
  if (!isValidUnitCode(code)) {
    return jsonError("This QR code is not a valid ElAre product code.", 404);
  }
  if (!isServerSupabaseConfigured) {
    return jsonError(
      "Product registration is not configured yet. Please contact ElAre support.",
      503
    );
  }
  const { data, error } = await anonClient().rpc("get_unit_public", {
    p_code: code,
  });
  if (error) return jsonError(error.message, 500);
  if (!data) {
    return jsonError(
      "We could not find this product code. Please check the tag and try again.",
      404
    );
  }
  return NextResponse.json({ unit: data });
}

/**
 * Register this physical unit to the logged-in customer.
 * Atomicity / one-time-only is enforced in the register_product RPC
 * (row lock + unique constraint on product_registrations.unit_id).
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/register/[code]">
) {
  const { code: raw } = await ctx.params;
  const code = normalizeUnitCode(decodeURIComponent(raw));
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const customerId = String(body.customerId ?? "").trim();
  const fullName = String(body.fullName ?? "").trim();
  const purchaseDate = body.purchaseDate ? String(body.purchaseDate) : null;
  const errors = validateRegistrationInput({ code, customerId, fullName, purchaseDate });
  if (errors.length) return jsonError(errors[0]);

  const result = await requireUser(request);
  if ("response" in result) return result.response;

  const { data, error } = await userClient(result.auth.token).rpc(
    "register_product",
    {
      p_code: code,
      p_customer_id: customerId,
      p_full_name: fullName,
      p_purchase_date: purchaseDate,
    }
  );
  if (error) {
    const message = error.message || "Registration failed.";
    const status = message.includes("already registered")
      ? 409
      : message.includes("not found")
        ? 404
        : 400;
    return jsonError(message, status);
  }
  return NextResponse.json({ registration: data }, { status: 201 });
}
