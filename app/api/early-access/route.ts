import { NextResponse } from "next/server";
import {
  anonClient,
  bearerToken,
  isServerSupabaseConfigured,
  requireUser,
} from "@/lib/server/supabaseServer";
import { evaluateEarlyAccess, tierForCount, type MembershipTier } from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

/**
 * Early-access catalogue. Everyone can see that a drop exists; only
 * eligible Elite/Premier members get `allowed: true` (and the discount).
 * Purchase enforcement happens again in /api/early-access/validate and
 * /api/orders — hiding UI is never the only check.
 */
export async function GET(request: Request) {
  if (!isServerSupabaseConfigured) {
    return NextResponse.json({ earlyAccess: [], tier: "regular", configured: false });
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
      "id,product_id,starts_at,ends_at,eligible_tiers,discount_percent,premier_priority_hours,is_enabled,products(id,title,slug,code,images,price,discount_price,sizes,colors,stock,availability)"
    )
    .eq("is_enabled", true)
    .order("starts_at", { ascending: true });
  if (error) {
    return NextResponse.json({ earlyAccess: [], tier, configured: true, note: error.message });
  }
  const items = (data ?? []).map((row) => {
    const decision = evaluateEarlyAccess(
      {
        isEnabled: row.is_enabled,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        eligibleTiers: row.eligible_tiers ?? [],
        discountPercent: Number(row.discount_percent) || 0,
        premierPriorityHours: row.premier_priority_hours,
      },
      tier
    );
    return { ...row, allowed: decision.allowed, reason: decision.reason, effectiveDiscountPercent: decision.discountPercent };
  });
  return NextResponse.json({ earlyAccess: items, tier, configured: true });
}
