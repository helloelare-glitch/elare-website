import { NextResponse } from "next/server";
import { dataClient, requireAdmin } from "@/lib/server/supabaseServer";
import { tierForCount } from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

function monthKey(iso: string) {
  return iso.slice(0, 7); // YYYY-MM
}

/**
 * Business statistics computed only from real database records.
 * Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD filters registrations/orders.
 * Tables that do not exist yet (migration not run) yield zeroes + a note,
 * never invented numbers.
 */
export async function GET(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const params = new URL(request.url).searchParams;
  const from = params.get("from");
  const to = params.get("to");
  const db = dataClient(result.auth.token);
  const notes: string[] = [];

  const [productsRes, unitsRes, regsRes, profilesRes, ordersRes] =
    await Promise.all([
      db.from("products").select("id,title,code,stock,availability"),
      db.from("product_units").select("id,code,product_id,status"),
      db
        .from("product_registrations")
        .select("id,unit_code,user_id,registered_at,product_units(product_id,products(title))")
        .order("registered_at", { ascending: true }),
      db.from("profiles").select("id,role,membership_tier,registered_count"),
      db.from("orders").select("id,total,status,payment_status,created_at,items"),
    ]);

  for (const [name, res] of [
    ["products", productsRes],
    ["product_units", unitsRes],
    ["product_registrations", regsRes],
    ["profiles", profilesRes],
    ["orders", ordersRes],
  ] as const) {
    if (res.error) notes.push(`${name}: ${res.error.message}`);
  }

  const products = productsRes.data ?? [];
  const units = unitsRes.data ?? [];
  const inRange = (iso: string) =>
    (!from || iso.slice(0, 10) >= from) && (!to || iso.slice(0, 10) <= to);
  const registrations = (regsRes.data ?? []).filter((r) =>
    inRange(String(r.registered_at))
  );
  const profiles = (profilesRes.data ?? []).filter((p) => p.role !== "admin");
  const orders = (ordersRes.data ?? []).filter((o) =>
    inRange(String(o.created_at))
  );

  const tierCounts = { regular: 0, elite: 0, premier: 0 };
  for (const p of profiles) {
    tierCounts[tierForCount(Number(p.registered_count) || 0)] += 1;
  }

  const byProduct = new Map<string, number>();
  for (const r of registrations) {
    const unit = r.product_units as unknown as {
      products?: { title?: string };
    } | null;
    const title = unit?.products?.title || "Unknown product";
    byProduct.set(title, (byProduct.get(title) || 0) + 1);
  }
  const mostRegistered = [...byProduct.entries()]
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Most popular = most units sold/registered per product.
  const soldByProduct = new Map<number, number>();
  for (const u of units) {
    if (u.status === "sold" || u.status === "registered") {
      soldByProduct.set(u.product_id, (soldByProduct.get(u.product_id) || 0) + 1);
    }
  }
  const mostPopular = products
    .map((p) => ({ title: p.title, count: soldByProduct.get(p.id) || 0 }))
    .filter((p) => p.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const monthly = new Map<string, { month: string; registrations: number; sales: number; revenue: number }>();
  const bucket = (iso: string) => {
    const key = monthKey(iso);
    if (!monthly.has(key))
      monthly.set(key, { month: key, registrations: 0, sales: 0, revenue: 0 });
    return monthly.get(key)!;
  };
  for (const r of registrations) bucket(String(r.registered_at)).registrations += 1;
  for (const o of orders) {
    const b = bucket(String(o.created_at));
    b.sales += 1;
    if (o.payment_status === "paid" || o.status !== "cancelled") {
      b.revenue += Number(o.total) || 0;
    }
  }

  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return NextResponse.json({
    stats: {
      totalProducts: products.length,
      activeProducts: products.filter((p) => p.availability === "active").length,
      totalAvailableStock: products.reduce(
        (s, p) => s + (Number(p.stock) || 0),
        0
      ),
      totalUnits: units.length,
      totalSold: units.filter((u) => u.status === "sold" || u.status === "registered").length,
      totalRegisteredProducts: registrations.length,
      totalRegisteredCustomers: new Set(registrations.map((r) => r.user_id)).size,
      totalCustomers: profiles.length,
      eliteMembers: tierCounts.elite,
      premierMembers: tierCounts.premier,
      regularMembers: tierCounts.regular,
      lowStock: products
        .filter((p) => p.availability === "active" && Number(p.stock) <= 5)
        .map((p) => ({ id: p.id, title: p.title, code: p.code, stock: p.stock })),
      mostPopular,
      mostRegistered,
      monthly: [...monthly.values()].sort((a, b) => a.month.localeCompare(b.month)),
      totalOrders: orders.length,
      revenue,
    },
    notes,
  });
}
