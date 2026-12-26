import { NextResponse } from "next/server";
import {
  anonClient,
  isServerSupabaseConfigured,
  mapDbProduct,
} from "@/lib/server/supabaseServer";

export const dynamic = "force-dynamic";

/**
 * Public catalogue. Returns admin-managed DB products when Supabase is
 * configured and has active products; otherwise `source: "static"` tells the
 * storefront to use the bundled data/products.ts fallback.
 */
export async function GET() {
  if (!isServerSupabaseConfigured) {
    return NextResponse.json({ source: "static", products: [] });
  }
  const { data, error } = await anonClient()
    .from("products")
    .select("*")
    .eq("availability", "active")
    .order("created_at", { ascending: false });
  if (error || !data || data.length === 0) {
    return NextResponse.json({
      source: "static",
      products: [],
      note: error ? "Database catalogue unavailable; using static fallback." : undefined,
    });
  }
  return NextResponse.json({
    source: "database",
    products: data.map((row) => mapDbProduct(row as Record<string, unknown>)),
  });
}
