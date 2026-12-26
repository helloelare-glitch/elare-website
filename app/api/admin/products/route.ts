import { NextResponse } from "next/server";
import {
  dataClient,
  jsonError,
  requireAdmin,
} from "@/lib/server/supabaseServer";
import { slugify, unitCodePrefix } from "@/lib/elare/domain";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const { data, error } = await dataClient(result.auth.token)
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ products: data ?? [] });
}

function cleanProduct(body: Record<string, unknown>) {
  const title = String(body.title ?? body.name ?? "").trim();
  const code = String(body.code ?? "").trim().toUpperCase();
  const price = Number(body.price);
  const discountPrice =
    body.discount_price === "" || body.discount_price == null
      ? price
      : Number(body.discount_price);
  const list = (v: unknown) =>
    Array.isArray(v)
      ? v.map((x) => String(x).trim()).filter(Boolean)
      : String(v ?? "")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
  return {
    title,
    code,
    slug: slugify(String(body.slug || title)),
    category: String(body.category ?? "").trim(),
    subcategory: String(body.subcategory ?? "").trim() || null,
    brand: String(body.brand ?? "ElAre").trim() || "ElAre",
    description: String(body.description ?? "").trim(),
    price,
    discount_price: discountPrice,
    images: list(body.images),
    sizes: list(body.sizes),
    colors: list(body.colors),
    stock: Math.max(0, Math.floor(Number(body.stock) || 0)),
    material: String(body.material ?? "").trim() || null,
    manufacturing_date: body.manufacturing_date
      ? String(body.manufacturing_date)
      : null,
    availability: ["active", "inactive", "sold_out"].includes(
      String(body.availability)
    )
      ? String(body.availability)
      : "active",
    featured: Boolean(body.featured),
    new_arrival: Boolean(body.new_arrival),
  };
}

function validateProduct(p: ReturnType<typeof cleanProduct>) {
  if (!p.title) return "Product name is required.";
  if (!p.code) return "Unique product code is required (e.g. LR1).";
  if (!p.category) return "Category is required.";
  if (!(p.price > 0)) return "Price must be greater than 0.";
  if (p.discount_price < 0 || p.discount_price > p.price)
    return "Discounted price must be between 0 and the price.";
  return null;
}

export async function POST(request: Request) {
  const result = await requireAdmin(request);
  if ("response" in result) return result.response;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const product = cleanProduct(body);
  const problem = validateProduct(product);
  if (problem) return jsonError(problem);
  const db = dataClient(result.auth.token);
  const { data, error } = await db
    .from("products")
    .insert(product)
    .select("*")
    .single();
  if (error) {
    return jsonError(
      error.message.includes("duplicate")
        ? "A product with this code or slug already exists."
        : error.message,
      409
    );
  }
  // Optionally auto-generate physical units (QR codes) for initial stock.
  const unitsToCreate = Math.min(
    500,
    Math.max(0, Math.floor(Number(body.generate_units) || 0))
  );
  let units: unknown[] = [];
  if (unitsToCreate > 0) {
    const { data: created, error: unitError } = await db.rpc(
      "generate_product_units",
      {
        p_product_id: data.id,
        p_prefix: unitCodePrefix(product.code),
        p_quantity: unitsToCreate,
        p_size: String(body.unit_size ?? product.sizes[0] ?? ""),
        p_color: String(body.unit_color ?? product.colors[0] ?? ""),
      }
    );
    if (unitError) {
      return NextResponse.json(
        { product: data, units: [], warning: `Product saved, but QR units failed: ${unitError.message}` },
        { status: 201 }
      );
    }
    units = created ?? [];
  }
  return NextResponse.json({ product: data, units }, { status: 201 });
}
