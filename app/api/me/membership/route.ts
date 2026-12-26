import { NextResponse } from "next/server";
import { dataClient, requireUser } from "@/lib/server/supabaseServer";
import {
  TIER_LABELS,
  registrationsToNextTier,
  tierForCount,
} from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

/**
 * Membership is computed server-side from eligible registrations only.
 * Customers cannot set their own tier (no PATCH endpoint exists, and RLS
 * blocks direct profile tier updates — see migration).
 */
export async function GET(request: Request) {
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  const db = dataClient(result.auth.token);
  const { count } = await db
    .from("product_registrations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", result.auth.user.id)
    .eq("eligible", true);
  const registeredCount = count ?? result.auth.profile?.registered_count ?? 0;
  const tier = tierForCount(registeredCount);
  const { data: history } = await db
    .from("membership_history")
    .select("from_tier,to_tier,registered_count,created_at")
    .eq("user_id", result.auth.user.id)
    .order("created_at", { ascending: false })
    .limit(20);
  return NextResponse.json({
    membership: {
      tier,
      label: TIER_LABELS[tier],
      registeredCount,
      toNextTier: registrationsToNextTier(registeredCount),
      customerId: result.auth.profile?.customer_id ?? null,
      fullName: result.auth.profile?.full_name ?? null,
      role: result.auth.profile?.role ?? "customer",
      history: history ?? [],
    },
  });
}
