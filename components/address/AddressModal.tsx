"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";

import { saveAddress } from "@/lib/address";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
};

export default function AddressModal({
  open,
  onClose,
  onSaved,
}: Props) {
  const [loading, setLoading] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");

  const [house, setHouse] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");

  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");

  const [isDefault, setIsDefault] =
    useState(false);

  if (!open) return null;

  async function handleSave() {
    if (
      !firstName ||
      !lastName ||
      !phone ||
      !house ||
      !street ||
      !city ||
      !state ||
      !pincode
    ) {
      toast.error(
        "Please fill all required fields."
      );
      return;
    }

    try {
      setLoading(true);

      await saveAddress({
        first_name: firstName,
        last_name: lastName,
        phone,

        house,
        street,
        landmark,

        city,
        state,
        pincode,

        is_default: isDefault,
      });

      toast.success(
        "Address saved successfully."
      );

      onSaved?.();

      onClose();

      setFirstName("");
      setLastName("");
      setPhone("");

      setHouse("");
      setStreet("");
      setLandmark("");

      setCity("");
      setState("");
      setPincode("");

      setIsDefault(false);

    } catch (error) {
      console.error(error);

      toast.error(
        "Failed to save address."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) =>
          e.stopPropagation()
        }
        className="relative w-[92%] max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-[32px] border border-[#2A2A2A] bg-gradient-to-br from-[#181818] via-[#141414] to-[#101010] shadow-[0_35px_90px_rgba(0,0,0,.6)]"
      >
        <div className="absolute -right-24 -top-24 h-60 w-60 rounded-full bg-[#D4AF37]/10 blur-3xl" />

        <div className="flex items-center justify-between border-b border-[#262626] px-8 py-6">

          <div>

            <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37]">
              ELARE
            </p>

            <h2
              className="mt-2 text-3xl"
              style={{
                fontFamily:
                  "var(--font-heading)",
              }}
            >
              Add Address
            </h2>

          </div>

          <button
            onClick={onClose}
            className="rounded-full border border-[#333] p-2 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
          >
            <X size={18} />
          </button>

        </div>

        <div className="grid gap-5 p-8 md:grid-cols-2 overflow-y-auto flex-1 min-h-0">

          <input
            className="premium-input"
            placeholder="First Name"
            value={firstName}
            onChange={(e) =>
              setFirstName(e.target.value)
            }
          />

          <input
            className="premium-input"
            placeholder="Last Name"
            value={lastName}
            onChange={(e) =>
              setLastName(e.target.value)
            }
          />

          <input
            className="premium-input md:col-span-2"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
          />

          <input
            className="premium-input md:col-span-2"
            placeholder="House / Flat No."
            value={house}
            onChange={(e) =>
              setHouse(e.target.value)
            }
          />

          <input
            className="premium-input md:col-span-2"
            placeholder="Street"
            value={street}
            onChange={(e) =>
              setStreet(e.target.value)
            }
          />

          <input
            className="premium-input md:col-span-2"
            placeholder="Landmark"
            value={landmark}
            onChange={(e) =>
              setLandmark(e.target.value)
            }
          />
                    <input
            className="premium-input"
            placeholder="City"
            value={city}
            onChange={(e) =>
              setCity(e.target.value)
            }
          />

          <input
            className="premium-input"
            placeholder="State"
            value={state}
            onChange={(e) =>
              setState(e.target.value)
            }
          />

          <input
            className="premium-input md:col-span-2"
            placeholder="Pincode"
            value={pincode}
            onChange={(e) =>
              setPincode(e.target.value)
            }
          />

        </div>

        {/* Footer */}

        <div className="flex flex-col gap-5 border-t border-[#262626] px-8 py-6 sm:flex-row sm:items-center sm:justify-between">

          <label className="flex items-center gap-3 text-sm text-gray-300">

            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) =>
                setIsDefault(e.target.checked)
              }
              className="h-4 w-4 accent-[#D4AF37]"
            />

            Make this my default address

          </label>

          <div className="flex gap-3">

            <button
              onClick={onClose}
              disabled={loading}
              className="rounded-full border border-[#333] px-6 py-3 text-gray-300 transition-all duration-300 hover:border-[#D4AF37] hover:text-[#D4AF37]"
            >
              Cancel
            </button>

            <button
              onClick={handleSave}
              disabled={loading}
              className="rounded-full bg-[#D4AF37] px-8 py-3 font-semibold text-black transition-all duration-300 hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Address"}
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}