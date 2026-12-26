import { NextResponse } from "next/server";
import { dataClient, jsonError, requireAdmin } from "@/lib/server/supabaseServer";
import { slugify } from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

const ALLOWED = [
  "title", "code", "slug", "category", "subcategory", "brand", "description",
  "price", "discount_price", "images", "sizes", "colors", "stock", "material",
  "manufacturing_date", "availability", "featured", "new_arrival",
] as const;

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/admin/products/[id]">
) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const patch: Record<string, unknown> = {};
  for (const key of ALLOWED) {
    if (key in body) patch[key] = body[key];
  }
  if (typeof patch.title === "string" && !patch.slug) {
    patch.slug = slugify(patch.title);
  }
  if (typeof patch.code === "string") patch.code = patch.code.toUpperCase();
  if (patch.price !== undefined && !(Number(patch.price) > 0))
    return jsonError("Price must be greater than 0.");
  if (
    patch.discount_price !== undefined &&
    patch.price !== undefined &&
    Number(patch.discount_price) > Number(patch.price)
  )
    return jsonError("Discounted price cannot exceed the price.");
  patch.updated_at = new Date().toISOString();
  const { data, error } = await dataClient(result.auth.token)
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();
  if (error) return jsonError(error.message, 409);
  return NextResponse.json({ product: data });
}

/** DELETE deactivates by default; ?hard=1 permanently deletes (admin only). */
export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/admin/products/[id]">
) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { id } = await ctx.params;
  const hard = new URL(request.url).searchParams.get("hard") === "1";
  const db = dataClient(result.auth.token);
  if (hard) {
    const { error } = await db.from("products").delete().eq("id", id);
    if (error)
      return jsonError(
        "Could not delete. The product may have registered units; deactivate it instead. " +
          error.message,
        409
      );
    return NextResponse.json({ deleted: true });
  }
  const { data, error } = await db
    .from("products")
    .update({ availability: "inactive", updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ product: data, deactivated: true });
}
