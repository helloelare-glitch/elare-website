import { supabase } from "@/lib/supabase";
import { generateProductUID } from "@/lib/uid";

type GenerateInventoryParams = {
  sku: string;
  productId: number;
  productSlug: string;
  title: string;
  size: string;
  color: string;
  quantity: number;
  gsm?: number;
  fabric?: string;
  fit?: string;
  batchNo?: string;
};

export async function generateInventory({
  sku,
  productId,
  productSlug,
  title,
  size,
  color,
  quantity,
  gsm,
  fabric,
  fit,
  batchNo,
}: GenerateInventoryParams) {
  // Get current serial
  const { data: serialRow } = await supabase
    .from("product_serials")
    .select("*")
    .eq("sku", sku)
    .single();

  let currentSerial = serialRow?.last_serial ?? 0;

  const rows = [];

  for (let i = 1; i <= quantity; i++) {
    currentSerial++;

    rows.push({
      uid: generateProductUID(sku, currentSerial),
      product_id: productId,
      product_slug: productSlug,
      title,
      size,
      color,
      gsm,
      fabric,
      fit,
      batch_no: batchNo,
    });
  }

  const { error } = await supabase
    .from("product_registry")
    .insert(rows);

  if (error) throw error;

  await supabase
    .from("product_serials")
    .upsert({
      sku,
      last_serial: currentSerial,
    });
}