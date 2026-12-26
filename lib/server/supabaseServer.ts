import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

/**
 * Server-side Supabase helpers for Route Handlers.
 *
 * Auth model: the browser sends the Supabase session access token as
 * `Authorization: Bearer <token>`. We verify it with Supabase Auth
 * (auth.getUser) on every request — never trust a user id from the body.
 *
 * Data access: if SUPABASE_SERVICE_ROLE_KEY is set on the server we use it
 * ONLY after the caller's identity/role has been verified, for admin and
 * aggregate queries. Otherwise we use a client carrying the caller's JWT so
 * Row Level Security applies. The service-role key must never be exposed
 * to the browser (no NEXT_PUBLIC_ prefix).
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isServerSupabaseConfigured = Boolean(url && anonKey);

export function anonClient(): SupabaseClient {
  return createClient(url || "https://placeholder.supabase.co", anonKey || "placeholder", {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function userClient(token: string): SupabaseClient {
  return createClient(url || "https://placeholder.supabase.co", anonKey || "placeholder", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

/** Privileged client when available, else the caller's RLS-bound client. */
export function dataClient(token?: string): SupabaseClient {
  if (serviceKey && url) {
    return createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return token ? userClient(token) : anonClient();
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export type AuthedUser = {
  user: User;
  token: string;
  profile: {
    id: string;
    customer_id: string | null;
    full_name: string | null;
    email: string | null;
    role: string;
    membership_tier: string;
    registered_count: number;
  } | null;
};

export async function requireUser(
  request: Request
): Promise<{ auth: AuthedUser } | { response: NextResponse }> {
  if (!isServerSupabaseConfigured) {
    return {
      response: NextResponse.json(
        { error: "Supabase is not configured on the server yet. See docs/ELARE_SETUP.md." },
        { status: 503 }
      ),
    };
  }
  const token = bearerToken(request);
  if (!token) {
    return {
      response: NextResponse.json(
        { error: "Please log in to continue." },
        { status: 401 }
      ),
    };
  }
  const { data, error } = await anonClient().auth.getUser(token);
  if (error || !data.user) {
    return {
      response: NextResponse.json(
        { error: "Your session has expired. Please log in again." },
        { status: 401 }
      ),
    };
  }
  // Ensure a profile row exists (idempotent RPC), then read it.
  const client = userClient(token);
  await client.rpc("ensure_my_profile");
  const { data: profile } = await dataClient(token)
    .from("profiles")
    .select("id,customer_id,full_name,email,role,membership_tier,registered_count")
    .eq("id", data.user.id)
    .maybeSingle();
  return { auth: { user: data.user, token, profile: profile ?? null } };
}

export async function requireAdmin(
  request: Request
): Promise<{ auth: AuthedUser } | { response: NextResponse }> {
  const result = await requireUser(request);
  if ("response" in result) return result;
  if (result.auth.profile?.role !== "admin") {
    return {
      response: NextResponse.json(
        { error: "Admin access only. Your account does not have the admin role." },
        { status: 403 }
      ),
    };
  }
  return result;
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Map a DB product row to the shape the existing storefront uses. */
export function mapDbProduct(row: Record<string, unknown>) {
  const images = Array.isArray(row.images) ? (row.images as string[]) : [];
  return {
    id: Number(row.id),
    slug: String(row.slug),
    sku: String(row.code ?? ""),
    category: String(row.category ?? ""),
    subcategory: row.subcategory ? String(row.subcategory) : null,
    title: String(row.title ?? row.name ?? ""),
    brand: String(row.brand ?? "ElAre"),
    description: String(row.description ?? ""),
    price: Number(row.price ?? 0),
    discountPrice: Number(row.discount_price ?? row.price ?? 0),
    images: images.length ? images : ["/logo.png"],
    sizes:
      Array.isArray(row.sizes) && row.sizes.length ? (row.sizes as string[]) : ["M"],
    colors: Array.isArray(row.colors) ? (row.colors as string[]) : [],
    stock: Number(row.stock ?? 0),
    featured: Boolean(row.featured),
    newArrival: Boolean(row.new_arrival),
    material: row.material ? String(row.material) : null,
    manufacturingDate: row.manufacturing_date
      ? String(row.manufacturing_date)
      : null,
    availability: String(row.availability ?? "active"),
    source: "database" as const,
  };
}
