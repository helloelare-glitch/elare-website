import { NextResponse } from "next/server";
import {
  anonClient,
  bearerToken,
  isServerSupabaseConfigured,
  jsonError,
  requireUser,
} from "@/lib/server/supabaseServer";
import {
  discountedPrice,
  evaluateEarlyAccess,
  tierForCount,
  type MembershipTier,
} from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

/**
 * Server-side checkout gate. The cart/checkout calls this before placing an
 * order; if any cart item is an early-access product the caller is not
 * eligible for, the order is refused here — not just hidden in the UI.
 * Body: { items: [{ id?: number, slug?: string, price: number, quantity: number }] }
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    items?: { id?: number; slug?: string; price?: number; quantity?: number }[];
  };
  const items = Array.isArray(body.items) ? body.items : [];
  if (!isServerSupabaseConfigured) {
    // No DB yet: nothing is early-access gated; static catalogue checkout proceeds.
    return NextResponse.json({ allowed: true, tier: "regular", discounts: [] });
  }
  let tier: MembershipTier = "regular";
  if (bearerToken(request)) {
    const result = await requireUser(request);
    if (!("response" in result)) {
      tier = tierForCount(result.auth.profile?.registered_count ?? 0);
    }
  }
  const { data, error } = await anonClient()
    .from("early_access_products")
    .select(
      "product_id,starts_at,ends_at,eligible_tiers,discount_percent,premier_priority_hours,is_enabled,products(id,slug,title,price,discount_price)"
    )
    .eq("is_enabled", true);
  if (error || !data?.length) {
    return NextResponse.json({ allowed: true, tier, discounts: [] });
  }
  const discounts: { productId: number; slug: string; discountPercent: number; unitPrice: number }[] = [];
  for (const item of items) {
    const match = data.find((row) => {
      const product = row.products as unknown as { id: number; slug: string } | null;
      return (
        (item.id && Number(row.product_id) === Number(item.id)) ||
        (item.slug && product?.slug === item.slug)
      );
    });
    if (!match) continue;
    const product = match.products as unknown as {
      id: number; slug: string; title: string; price: number; discount_price: number;
    };
    const decision = evaluateEarlyAccess(
      {
        isEnabled: match.is_enabled,
        startsAt: match.starts_at,
        endsAt: match.ends_at,
        eligibleTiers: match.eligible_tiers ?? [],
        discountPercent: Number(match.discount_percent) || 0,
        premierPriorityHours: match.premier_priority_hours,
      },
      tier
    );
    if (!decision.allowed) {
      return jsonError(
        `"${product.title}" is an early-access product. ${decision.reason} Register 5 ElAre products to become Elite, or 11 for Premier.`,
        403
      );
    }
    const base = Number(product.discount_price ?? product.price) || Number(item.price) || 0;
    discounts.push({
      productId: product.id,
      slug: product.slug,
      discountPercent: decision.discountPercent,
      unitPrice: discountedPrice(base, decision.discountPercent),
    });
  }
  return NextResponse.json({ allowed: true, tier, discounts });
}
