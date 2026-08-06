"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Phone,
} from "lucide-react";

import AddressModal from "@/components/address/AddressModal";

import {
  getAddresses,
  deleteAddress,
  Address,
} from "@/lib/address";

import { toast } from "sonner";

export default function AddressesPage() {
  const [openModal, setOpenModal] = useState(false);

  const [loading, setLoading] =
    useState(true);

  const [addresses, setAddresses] =
    useState<Address[]>([]);

  async function loadAddresses() {
    try {
      setLoading(true);

      const data = await getAddresses();

      setAddresses(data);
    } catch (error) {
      console.error(error);

      toast.error(
        "Unable to load addresses."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAddresses();
  }, []);

  async function handleDelete(id: string) {
    const confirmDelete = window.confirm(
      "Delete this address?"
    );

    if (!confirmDelete) return;

    try {
      await deleteAddress(id);

      toast.success(
        "Address deleted."
      );

      loadAddresses();
    } catch {
      toast.error(
        "Unable to delete address."
      );
    }
  }

  return (
    <>
      <main
        className="
          min-h-screen
          text-white
          bg-[#0F0F0F]
          bg-[radial-gradient(circle_at_top,rgba(212,175,55,0.10),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(212,175,55,0.05),transparent_40%),#0F0F0F]
        "
      >
        <section className="mx-auto max-w-6xl px-5 py-10 lg:px-8">

          {/* Header */}

          <div className="flex items-center justify-between">

            <div>

              <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]">
                ELARE ACCOUNT
              </p>

              <h1
                className="mt-2 text-4xl"
                style={{
                  fontFamily:
                    "var(--font-heading)",
                }}
              >
                My Addresses
              </h1>

              <p className="mt-3 max-w-xl text-gray-400">
                Manage your saved delivery
                locations for faster
                checkout.
              </p>

            </div>

            {addresses.length > 0 && (
              <button
                onClick={() =>
                  setOpenModal(true)
                }
                className="hidden items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black transition-all duration-300 hover:scale-[1.03] md:flex"
              >
                <Plus size={18} />

                Add Address

              </button>
            )}

          </div>

          <div className="mt-10">
          {loading ? (

<div className="flex items-center justify-center py-24">

  <div className="text-center">

    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#2A2A2A] border-t-[#D4AF37]" />

    <p className="mt-5 text-gray-400">
      Loading your addresses...
    </p>

  </div>

</div>

) : addresses.length === 0 ? (

<div className="relative overflow-hidden rounded-[30px] border border-[#2A2A2A] bg-gradient-to-br from-[#181818] via-[#141414] to-[#101010] p-12 text-center shadow-[0_25px_60px_rgba(0,0,0,.45)]">

  <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#D4AF37]/10 blur-3xl" />

  <div className="relative z-10">

    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#D4AF37]/10">

      <MapPin
        size={42}
        className="text-[#D4AF37]"
      />

    </div>

    <h2
      className="mt-8 text-3xl"
      style={{
        fontFamily:
          "var(--font-heading)",
      }}
    >
      No Addresses Yet
    </h2>

    <p className="mx-auto mt-5 max-w-md leading-8 text-gray-400">
      Add your first delivery address
      to enjoy faster checkout and a
      smoother shopping experience.
    </p>

    <button
      onClick={() =>
        setOpenModal(true)
      }
      className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#D4AF37] px-8 py-4 font-semibold text-black transition-all duration-300 hover:scale-[1.03]"
    >

      <Plus size={18} />

      Add New Address

    </button>

  </div>

</div>

) : (

<div className="grid gap-6">

  {addresses.map((address) => (

    <div
      key={address.id}
      className="group relative overflow-hidden rounded-[30px] border border-[#2A2A2A] bg-gradient-to-br from-[#181818] via-[#141414] to-[#101010] p-7 transition-all duration-500 hover:border-[#D4AF37]/40 hover:shadow-[0_20px_60px_rgba(212,175,55,.10)]"
    >

      <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#D4AF37]/10 opacity-0 blur-3xl transition-all duration-500 group-hover:opacity-100" />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">

        <div>

          <div className="flex items-center gap-3">

            <h2
              className="text-2xl"
              style={{
                fontFamily:
                  "var(--font-heading)",
              }}
            >
              {address.first_name}{" "}
              {address.last_name}
            </h2>

            {address.is_default && (

              <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]">

                Default

              </span>

            )}

          </div>

          <div className="mt-5 space-y-2 text-gray-400">

            <p>
              {address.house}
            </p>

            <p>
              {address.street}
            </p>

            {address.landmark && (
              <p>
                {address.landmark}
              </p>
            )}

            <p>
              {address.city},{" "}
              {address.state}
            </p>

            <p>
              {address.pincode}
            </p>

          </div>

          <div className="mt-6 flex items-center gap-3 text-[#D4AF37]">

            <Phone size={18} />

            <span>
              {address.phone}
            </span>

          </div>

        </div>

        <div className="flex gap-3">
        <button
                        disabled
                        className="flex items-center gap-2 rounded-full border border-[#2A2A2A] px-5 py-3 text-sm text-gray-500 transition-all duration-300"
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          address.id &&
                          handleDelete(address.id)
                        }
                        className="flex items-center gap-2 rounded-full border border-red-500/20 px-5 py-3 text-sm text-red-400 transition-all duration-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>

                    </div>

                  </div>

                </div>

              ))}

              <div className="flex justify-center pt-2">

                <button
                  onClick={() =>
                    setOpenModal(true)
                  }
                  className="inline-flex items-center gap-3 rounded-full bg-[#D4AF37] px-8 py-4 font-semibold text-black transition-all duration-300 hover:scale-[1.03]"
                >
                  <Plus size={18} />

                  Add Another Address

                </button>

              </div>

            </div>

          )}
 </div>
        </section>

      </main>

      <AddressModal
        open={openModal}
        onClose={() =>
          setOpenModal(false)
        }
        onSaved={() => {
          setOpenModal(false);
          loadAddresses();
        }}
      />

    </>
  );
}