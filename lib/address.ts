import { supabase } from "@/lib/supabase";

export type Address = {
  id?: string;

  user_id?: string;

  first_name: string;
  last_name: string;
  phone: string;

  house: string;
  street: string;
  landmark: string;

  city: string;
  state: string;
  pincode: string;

  is_default: boolean;
};

export async function saveAddress(address: Address) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
  
    if (!user) {
      throw new Error("Please login first.");
    }
  
    // If this address is marked as default,
    // remove the default flag from all existing addresses.
    if (address.is_default) {
      const { error } = await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
  
      if (error) throw error;
    }
  
    // Insert the new address
    const { error } = await supabase
      .from("addresses")
      .insert({
        ...address,
        user_id: user.id,
      });
  
    if (error) throw error;
  
    return true;
  }
export async function getAddresses() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: false,
    });

  if (error) throw error;

  return data;
}

export async function deleteAddress(
  id: string
) {
  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", id);

  if (error) throw error;
}