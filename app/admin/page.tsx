"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Download, Loader2, Printer, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/elare/client";
import { registrationUrl } from "@/lib/elare/domain";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number; code: string; slug: string; title: string; category: string;
  subcategory: string | null; description: string; price: number;
  discount_price: number | null; images: string[]; sizes: string[];
  colors: string[]; stock: number; material: string | null;
  manufacturing_date: string | null; availability: string;
  featured: boolean; new_arrival: boolean;
};
type Unit = {
  id: string; code: string; product_id: number; size: string | null;
  color: string | null; status: string; registered_at: string | null;
  products?: { title: string } | null;
};
type Stats = {
  totalProducts: number; totalAvailableStock: number; totalSold: number;
  totalRegisteredProducts: number; totalRegisteredCustomers: number;
  eliteMembers: number; premierMembers: number; regularMembers: number;
  totalOrders: number; revenue: number;
  lowStock: { id: number; title: string; code: string; stock: number }[];
  mostPopular: { title: string; count: number }[];
  mostRegistered: { title: string; count: number }[];
  monthly: { month: string; registrations: number; sales: number; revenue: number }[];
};
type Early = {
  id: string; product_id: number; starts_at: string; ends_at: string;
  eligible_tiers: string[]; discount_percent: number;
  premier_priority_hours: number; is_enabled: boolean;
  products?: { title: string } | null;
};
type Registration = {
  id: string; unit_code: string; customer_id: string; full_name: string;
  purchase_date: string | null; registered_at: string;
  product_units?: { product_id: number; size: string | null; color: string | null; products?: { title: string } | null } | null;
};

const emptyForm = {
  title: "", code: "", category: "men", subcategory: "", description: "",
  price: "", discount_price: "", stock: "0", sizes: "S,M,L,XL", colors: "",
  material: "", manufacturing_date: "", availability: "active",
  images: "", generate_units: "0", unit_size: "", unit_color: "",
};

const inputClass = "premium-input";
const labelClass = "mb-1.5 block text-xs uppercase tracking-widest text-gray-400";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"overview" | "products" | "units" | "early" | "registrations">("overview");
  const [access, setAccess] = useState<"loading" | "ok" | "denied" | "error">("loading");
  const [accessError, setAccessError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsNotes, setStatsNotes] = useState<string[]>([]);
  const [early, setEarly] = useState<Early[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [unitProduct, setUnitProduct] = useState("");
  const [unitQty, setUnitQty] = useState("10");
  const [unitSize, setUnitSize] = useState("");
  const [unitColor, setUnitColor] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [earlyForm, setEarlyForm] = useState({
    product_id: "", starts_at: "", ends_at: "", discount_percent: "10",
    premier_priority_hours: "24", elite: true, premier: true,
  });
  const [regProductFilter, setRegProductFilter] = useState("");

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  const loadAll = useCallback(async () => {
    const qs = new URLSearchParams();
    if (from) qs.set("from", from);
    if (to) qs.set("to", to);
    const [statsRes, productsRes, unitsRes, earlyRes, regsRes] = await Promise.all([
      apiFetch<{ stats: Stats; notes: string[] }>(`/api/admin/stats?${qs}`),
      apiFetch<{ products: Product[] }>("/api/admin/products"),
      apiFetch<{ units: Unit[] }>("/api/admin/units"),
      apiFetch<{ earlyAccess: Early[] }>("/api/admin/early-access"),
      apiFetch<{ registrations: Registration[] }>("/api/admin/registrations"),
    ]);
    if (statsRes.status === 403) {
      setAccess("denied");
      setAccessError(statsRes.data.error || "Admin access only.");
      return;
    }
    if (!statsRes.ok) {
      setAccess("error");
      setAccessError(statsRes.data.error || "Could not load admin data. Has the database migration been run?");
      return;
    }
    setAccess("ok");
    setStats(statsRes.data.stats);
    setStatsNotes(statsRes.data.notes || []);
    if (productsRes.ok) setProducts(productsRes.data.products || []);
    if (unitsRes.ok) setUnits(unitsRes.data.units || []);
    if (earlyRes.ok) setEarly(earlyRes.data.earlyAccess || []);
    if (regsRes.ok) setRegistrations(regsRes.data.registrations || []);
  }, [from, to]);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;
    (async () => {
      if (!cancelled) await loadAll();
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, loadAll]);

  // Generate QR thumbnails for visible units.
  const visibleUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          (!unitProduct || String(u.product_id) === unitProduct) &&
          (!unitSearch || u.code.toLowerCase().includes(unitSearch.toLowerCase()))
      ),
    [units, unitProduct, unitSearch]
  );
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next: Record<string, string> = {};
      for (const unit of visibleUnits.slice(0, 120)) {
        if (!qrImages[unit.code]) {
          next[unit.code] = await QRCode.toDataURL(registrationUrl(origin, unit.code), {
            width: 240, margin: 1,
          });
        }
      }
      if (!cancelled && Object.keys(next).length) {
        setQrImages((prev) => ({ ...prev, ...next }));
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleUnits, origin]);

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, file, { upsert: false });
      if (error) {
        toast.error(`Upload failed for ${file.name}: ${error.message}. You can paste image URLs instead.`);
        continue;
      }
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    if (urls.length) {
      setForm((f) => ({
        ...f,
        images: [f.images, ...urls].filter(Boolean).join("\n"),
      }));
      toast.success(`${urls.length} image(s) uploaded.`);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      discount_price: form.discount_price === "" ? null : Number(form.discount_price),
      stock: Number(form.stock),
      images: form.images.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map((s) => s.trim()).filter(Boolean),
      colors: form.colors.split(",").map((s) => s.trim()).filter(Boolean),
      generate_units: Number(form.generate_units),
    };
    const { ok, data } = editingId
      ? await apiFetch(`/api/admin/products/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await apiFetch<{ warning?: string }>("/api/admin/products", { method: "POST", body: JSON.stringify(payload) });
    setSaving(false);
    if (!ok) return toast.error(data.error || "Could not save product.");
    toast.success(editingId ? "Product updated." : "Product added. QR units generated if requested.");
    if ("warning" in data && data.warning) toast.warning(String(data.warning));
    setForm(emptyForm);
    setEditingId(null);
    loadAll();
  }

  function editProduct(p: Product) {
    setEditingId(p.id);
    setForm({
      title: p.title, code: p.code, category: p.category,
      subcategory: p.subcategory || "", description: p.description || "",
      price: String(p.price), discount_price: p.discount_price == null ? "" : String(p.discount_price),
      stock: String(p.stock), sizes: (p.sizes || []).join(","),
      colors: (p.colors || []).join(","), material: p.material || "",
      manufacturing_date: p.manufacturing_date || "", availability: p.availability,
      images: (p.images || []).join("\n"), generate_units: "0",
      unit_size: p.sizes?.[0] || "", unit_color: p.colors?.[0] || "",
    });
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(p: Product, hard: boolean) {
    const message = hard
      ? `Permanently delete "${p.title}"? This cannot be undone. Products with registered units cannot be hard-deleted.`
      : `Deactivate "${p.title}"? It will disappear from the shop but records are kept.`;
    if (!window.confirm(message)) return;
    const { ok, data } = await apiFetch(
      `/api/admin/products/${p.id}${hard ? "?hard=1" : ""}`,
      { method: "DELETE" }
    );
    if (!ok) return toast.error(data.error || "Delete failed.");
    toast.success(hard ? "Product deleted." : "Product deactivated.");
    loadAll();
  }

  async function generateUnits(e: React.FormEvent) {
    e.preventDefault();
    const { ok, data } = await apiFetch<{ units: Unit[] }>("/api/admin/units", {
      method: "POST",
      body: JSON.stringify({
        product_id: Number(unitProduct), quantity: Number(unitQty),
        size: unitSize, color: unitColor,
      }),
    });
    if (!ok) return toast.error(data.error || "Could not generate QR codes.");
    toast.success(`${data.units?.length || 0} QR code(s) generated.`);
    loadAll();
  }

  async function downloadQr(unit: Unit) {
    const url = await QRCode.toDataURL(registrationUrl(origin, unit.code), { width: 800, margin: 2 });
    const a = document.createElement("a");
    a.href = url;
    a.download = `${unit.code}-qr.png`;
    a.click();
  }

  async function printSheet() {
    const cards: string[] = [];
    for (const unit of visibleUnits) {
      const url = qrImages[unit.code] ||
        (await QRCode.toDataURL(registrationUrl(origin, unit.code), { width: 360, margin: 1 }));
      cards.push(
        `<div style="border:1px solid #ccc;border-radius:12px;padding:12px;text-align:center;break-inside:avoid">
           <img src="${url}" style="width:130px;height:130px" />
           <div style="font-weight:700;letter-spacing:2px;margin-top:6px">${unit.code}</div>
           <div style="font-size:11px;color:#444">${unit.products?.title || "ElAre"}${unit.size ? " · Size " + unit.size : ""}${unit.color ? " · " + unit.color : ""}</div>
           <div style="font-size:10px;color:#666">Scan to register · ElAre</div>
         </div>`
      );
    }
    const win = window.open("", "_blank");
    if (!win) return toast.error("Please allow pop-ups to print the QR sheet.");
    win.document.write(
      `<html><head><title>ElAre QR codes</title></head><body style="font-family:sans-serif">
       <h2>ElAre product QR codes (${visibleUnits.length})</h2>
       <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">${cards.join("")}</div>
       <script>window.onload=()=>window.print()</script></body></html>`
    );
    win.document.close();
  }

  async function saveEarly(e: React.FormEvent) {
    e.preventDefault();
    const tiers = [
      ...(earlyForm.elite ? ["elite"] : []),
      ...(earlyForm.premier ? ["premier"] : []),
    ];
    const { ok, data } = await apiFetch("/api/admin/early-access", {
      method: "POST",
      body: JSON.stringify({
        product_id: Number(earlyForm.product_id),
        starts_at: new Date(earlyForm.starts_at).toISOString(),
        ends_at: new Date(earlyForm.ends_at).toISOString(),
        eligible_tiers: tiers,
        discount_percent: Number(earlyForm.discount_percent),
        premier_priority_hours: Number(earlyForm.premier_priority_hours),
        is_enabled: true,
      }),
    });
    if (!ok) return toast.error(data.error || "Could not save early access.");
    toast.success("Early access saved.");
    loadAll();
  }

  if (authLoading || (user && access === "loading")) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0F0F0F]">
        <Loader2 className="animate-spin text-[#D4AF37]" size={38} />
      </main>
    );
  }
  if (!user || access === "denied") {
    return (
      <main className="min-h-screen bg-[#0F0F0F] px-5 py-16 text-white">
        <div className="mx-auto max-w-lg rounded-3xl border border-[#2A2A2A] bg-[#151515] p-8 text-center">
          <ShieldAlert className="mx-auto text-[#D4AF37]" size={40} aria-hidden />
          <h1 className="mt-4 text-3xl" style={{ fontFamily: "var(--font-heading)" }}>Admin Dashboard</h1>
          <p className="mt-3 leading-7 text-gray-400">
            {user
              ? accessError || "Your account does not have the admin role."
              : "Please log in with an admin account to manage ElAre."}
          </p>
          {!user ? (
            <Link href="/login?redirect=%2Fadmin" className="mt-6 inline-block rounded-full bg-[#D4AF37] px-7 py-3 font-semibold text-black">
              Admin log in
            </Link>
          ) : (
            <p className="mt-5 text-sm text-gray-500">
              The store owner can grant admin in Supabase — see docs/ELARE_SETUP.md (“Make the first admin”).
            </p>
          )}
        </div>
      </main>
    );
  }
  if (access === "error") {
    return (
      <main className="min-h-screen bg-[#0F0F0F] px-5 py-16 text-white">
        <div className="mx-auto max-w-lg rounded-3xl border border-red-500/30 bg-[#1a1111] p-8 text-center">
          <h1 className="text-3xl" style={{ fontFamily: "var(--font-heading)" }}>Admin setup needed</h1>
          <p className="mt-3 leading-7 text-red-200">{accessError}</p>
          <button onClick={loadAll} className="mt-6 rounded-full bg-[#D4AF37] px-7 py-3 font-semibold text-black">Retry</button>
        </div>
      </main>
    );
  }

  const maxMonthly = Math.max(1, ...(stats?.monthly.map((m) => Math.max(m.registrations, m.sales)) || [1]));
  const filteredRegs = registrations.filter(
    (r) => !regProductFilter || String(r.product_units?.product_id) === regProductFilter
  );

  return (
    <main className="min-h-screen bg-[#0F0F0F] text-white">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-xs uppercase tracking-[0.4em] text-[#D4AF37]">ElAre Admin</p>
        <h1 className="mt-2 text-4xl sm:text-5xl" style={{ fontFamily: "var(--font-heading)" }}>Dashboard</h1>

        <nav className="mt-7 flex flex-wrap gap-2" aria-label="Admin sections">
          {(
            [
              ["overview", "Overview"], ["products", "Products"],
              ["units", "QR Codes"], ["early", "Early Access"],
              ["registrations", "Registrations"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold ${tab === key ? "bg-[#D4AF37] text-black" : "border border-[#333] text-gray-300 hover:border-[#D4AF37]"}`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "overview" && stats ? (
          <div className="mt-8 space-y-8">
            <form
              className="flex flex-wrap items-end gap-3"
              onSubmit={(e) => { e.preventDefault(); loadAll(); }}
            >
              <div><label className={labelClass} htmlFor="from">From</label>
                <input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} [color-scheme:dark]`} /></div>
              <div><label className={labelClass} htmlFor="to">To</label>
                <input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputClass} [color-scheme:dark]`} /></div>
              <button className="rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black">Apply filter</button>
              {(from || to) && (
                <button type="button" onClick={() => { setFrom(""); setTo(""); }} className="rounded-full border border-[#333] px-5 py-3 text-sm">Clear</button>
              )}
            </form>
            {statsNotes.length ? (
              <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                Some tables are not ready yet ({statsNotes.join("; ")}). Run the Supabase migration — see docs/ELARE_SETUP.md.
              </p>
            ) : null}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                ["Total products", stats.totalProducts],
                ["Available stock", stats.totalAvailableStock],
                ["Sold / registered units", stats.totalSold],
                ["Registered products", stats.totalRegisteredProducts],
                ["Registered customers", stats.totalRegisteredCustomers],
                ["Elite members", stats.eliteMembers],
                ["Premier members", stats.premierMembers],
                ["Orders", stats.totalOrders],
                ["Revenue (₹)", stats.revenue.toLocaleString("en-IN")],
              ].map(([label, value]) => (
                <div key={label} className="rounded-3xl border border-[#262626] bg-[#151515] p-5">
                  <p className="text-xs uppercase tracking-widest text-gray-400">{label}</p>
                  <p className="mt-2 text-3xl font-semibold text-[#D4AF37]">{value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl border border-[#262626] bg-[#151515] p-6">
              <h2 className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>Monthly registrations & sales</h2>
              {stats.monthly.length === 0 ? (
                <p className="mt-4 text-gray-400">No registrations or orders in this period yet.</p>
              ) : (
                <div className="mt-6 flex items-end gap-4 overflow-x-auto pb-2">
                  {stats.monthly.map((m) => (
                    <div key={m.month} className="flex min-w-16 flex-col items-center gap-2">
                      <div className="flex h-36 items-end gap-1">
                        <div title={`${m.registrations} registrations`} className="w-5 rounded-t bg-[#D4AF37]" style={{ height: `${(m.registrations / maxMonthly) * 100}%` }} />
                        <div title={`${m.sales} orders · ₹${m.revenue}`} className="w-5 rounded-t bg-[#7c3aed]" style={{ height: `${(m.sales / maxMonthly) * 100}%` }} />
                      </div>
                      <span className="text-xs text-gray-400">{m.month}</span>
                      <span className="text-[11px] text-gray-500">{m.registrations} reg · {m.sales} orders<br />₹{m.revenue.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">Gold = registrations · Purple = orders. Figures come only from database records.</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              <div className="rounded-3xl border border-[#262626] bg-[#151515] p-6">
                <h3 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>Low stock (≤5)</h3>
                {stats.lowStock.length === 0 ? <p className="mt-3 text-sm text-gray-400">Nothing low right now.</p> : (
                  <ul className="mt-3 space-y-2 text-sm">{stats.lowStock.map((p) => (
                    <li key={p.id} className="flex justify-between"><span>{p.title} ({p.code})</span><span className="text-amber-300">{p.stock} left</span></li>
                  ))}</ul>
                )}
              </div>
              <div className="rounded-3xl border border-[#262626] bg-[#151515] p-6">
                <h3 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>Most popular</h3>
                {stats.mostPopular.length === 0 ? <p className="mt-3 text-sm text-gray-400">No sold/registered units yet.</p> : (
                  <ul className="mt-3 space-y-2 text-sm">{stats.mostPopular.map((p) => (
                    <li key={p.title} className="flex justify-between"><span>{p.title}</span><span className="text-[#D4AF37]">{p.count}</span></li>
                  ))}</ul>
                )}
              </div>
              <div className="rounded-3xl border border-[#262626] bg-[#151515] p-6">
                <h3 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>Most registered</h3>
                {stats.mostRegistered.length === 0 ? <p className="mt-3 text-sm text-gray-400">No registrations yet.</p> : (
                  <ul className="mt-3 space-y-2 text-sm">{stats.mostRegistered.map((p) => (
                    <li key={p.title} className="flex justify-between"><span>{p.title}</span><span className="text-[#D4AF37]">{p.count}</span></li>
                  ))}</ul>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "products" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[420px_1fr]">
            <form onSubmit={saveProduct} className="h-fit rounded-3xl border border-[#262626] bg-[#151515] p-6">
              <h2 className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>
                {editingId ? "Edit product" : "Add product"}
              </h2>
              <div className="mt-5 space-y-4">
                {(
                  [
                    ["title", "Product name *", "text"], ["code", "Unique product code * (e.g. LR1)", "text"],
                    ["category", "Category * (men/women/couple…)", "text"], ["subcategory", "Subcategory", "text"],
                    ["price", "Price ₹ *", "number"], ["discount_price", "Discounted price ₹", "number"],
                    ["stock", "Stock", "number"], ["sizes", "Sizes (comma separated)", "text"],
                    ["colors", "Colours (comma separated)", "text"], ["material", "Material / fabric", "text"],
                    ["manufacturing_date", "Manufacturing date", "date"],
                  ] as const
                ).map(([key, label, type]) => (
                  <div key={key}>
                    <label className={labelClass} htmlFor={`p-${key}`}>{label}</label>
                    <input
                      id={`p-${key}`} type={type} value={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className={`${inputClass} ${type === "date" ? "[color-scheme:dark]" : ""}`}
                      required={label.includes("*")}
                    />
                  </div>
                ))}
                <div>
                  <label className={labelClass} htmlFor="p-desc">Description</label>
                  <textarea id="p-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} rows={3} />
                </div>
                <div>
                  <label className={labelClass} htmlFor="p-availability">Availability</label>
                  <select id="p-availability" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} className={inputClass}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="sold_out">Sold out</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="p-images-upload">Upload images</label>
                  <input id="p-images-upload" type="file" accept="image/*" multiple
                    onChange={(e) => uploadImages(e.target.files)} className="text-sm text-gray-300" />
                  <label className={`${labelClass} mt-3`} htmlFor="p-images">…or image URLs (one per line)</label>
                  <textarea id="p-images" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} className={inputClass} rows={3} placeholder="/products/example.jpg" />
                </div>
                {!editingId ? (
                  <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-4">
                    <p className="text-sm font-semibold text-[#D4AF37]">Auto-generate QR codes</p>
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      <div><label className={labelClass} htmlFor="p-units">Units</label>
                        <input id="p-units" type="number" min="0" max="500" value={form.generate_units} onChange={(e) => setForm({ ...form, generate_units: e.target.value })} className={inputClass} /></div>
                      <div><label className={labelClass} htmlFor="p-unit-size">Size</label>
                        <input id="p-unit-size" value={form.unit_size} onChange={(e) => setForm({ ...form, unit_size: e.target.value })} className={inputClass} placeholder="M" /></div>
                      <div><label className={labelClass} htmlFor="p-unit-color">Colour</label>
                        <input id="p-unit-color" value={form.unit_color} onChange={(e) => setForm({ ...form, unit_color: e.target.value })} className={inputClass} placeholder="Blue" /></div>
                    </div>
                    <p className="mt-2 text-xs text-gray-400">Each unit gets a unique code like {form.code || "LR1"}-001 with its own QR.</p>
                  </div>
                ) : null}
                <div className="flex gap-3">
                  <button disabled={saving} className="flex-1 rounded-full bg-[#D4AF37] py-3 font-semibold text-black disabled:opacity-60">
                    {saving ? "Saving…" : editingId ? "Save changes" : "Add product"}
                  </button>
                  {editingId ? (
                    <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="rounded-full border border-[#333] px-5">Cancel</button>
                  ) : null}
                </div>
              </div>
            </form>

            <div className="space-y-4">
              {products.length === 0 ? (
                <p className="rounded-3xl border border-[#262626] bg-[#151515] p-8 text-gray-400">
                  No database products yet. Add your first product — once added, the shop shows database products instead of the static catalogue.
                </p>
              ) : products.map((p) => (
                <article key={p.id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-[#262626] bg-[#151515] p-5">
                  {p.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0]} alt={p.title} className="h-20 w-16 rounded-xl object-cover" />
                  ) : null}
                  <div className="min-w-48 flex-1">
                    <h3 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>{p.title}</h3>
                    <p className="text-sm text-gray-400">
                      {p.code} · {p.category}{p.subcategory ? ` / ${p.subcategory}` : ""} · ₹{p.discount_price ?? p.price}
                      {p.discount_price ? <span className="line-through"> ₹{p.price}</span> : null}
                    </p>
                    <p className="text-sm text-gray-400">
                      Stock {p.stock} · {(p.sizes || []).join("/")} · {(p.colors || []).join(", ")} · {p.availability}
                      {" "}· {units.filter((u) => u.product_id === p.id).length} QR units
                      {" "}· {registrations.filter((r) => r.product_units?.product_id === p.id).length} registered
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => editProduct(p)} className="rounded-full border border-[#D4AF37]/60 px-4 py-2 text-sm font-semibold text-[#D4AF37]">Edit</button>
                    <button onClick={() => { setUnitProduct(String(p.id)); setTab("units"); }} className="rounded-full border border-[#333] px-4 py-2 text-sm">QR codes</button>
                    <button onClick={() => deleteProduct(p, false)} className="rounded-full border border-amber-500/50 px-4 py-2 text-sm text-amber-300">Deactivate</button>
                    <button onClick={() => deleteProduct(p, true)} className="rounded-full border border-red-500/50 px-4 py-2 text-sm text-red-300">Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "units" ? (
          <div className="mt-8 space-y-6">
            <form onSubmit={generateUnits} className="grid gap-4 rounded-3xl border border-[#262626] bg-[#151515] p-6 sm:grid-cols-5">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="u-product">Product</label>
                <select id="u-product" required value={unitProduct} onChange={(e) => setUnitProduct(e.target.value)} className={inputClass}>
                  <option value="">Select product…</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.code})</option>)}
                </select>
              </div>
              <div><label className={labelClass} htmlFor="u-qty">Quantity</label>
                <input id="u-qty" type="number" min="1" max="500" value={unitQty} onChange={(e) => setUnitQty(e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass} htmlFor="u-size">Size</label>
                <input id="u-size" value={unitSize} onChange={(e) => setUnitSize(e.target.value)} className={inputClass} placeholder="M" /></div>
              <div><label className={labelClass} htmlFor="u-color">Colour</label>
                <input id="u-color" value={unitColor} onChange={(e) => setUnitColor(e.target.value)} className={inputClass} placeholder="Blue" /></div>
              <button className="rounded-full bg-[#D4AF37] px-6 py-3 font-semibold text-black sm:col-span-5 sm:w-fit">
                Generate QR codes
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <input
                aria-label="Search QR code" placeholder="Search code e.g. LR1-001"
                value={unitSearch} onChange={(e) => setUnitSearch(e.target.value)}
                className={`${inputClass} max-w-xs`}
              />
              <button onClick={printSheet} disabled={!visibleUnits.length} className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/60 px-5 py-3 font-semibold text-[#D4AF37] disabled:opacity-50">
                <Printer size={16} aria-hidden /> Print QR sheet ({visibleUnits.length})
              </button>
              <span className="text-sm text-gray-400">
                QR opens {origin || "your site"}/register/CODE
              </span>
            </div>

            {visibleUnits.length === 0 ? (
              <p className="rounded-3xl border border-[#262626] bg-[#151515] p-8 text-gray-400">No QR units yet. Generate units for a product above.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {visibleUnits.map((unit) => (
                  <article key={unit.id} className="rounded-3xl border border-[#262626] bg-[#151515] p-4 text-center">
                    {qrImages[unit.code] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={qrImages[unit.code]} alt={`QR code for ${unit.code}`} className="mx-auto h-28 w-28 rounded-lg bg-white p-1" />
                    ) : (
                      <div className="mx-auto flex h-28 w-28 items-center justify-center"><Loader2 className="animate-spin text-[#D4AF37]" /></div>
                    )}
                    <p className="mt-3 font-bold tracking-widest">{unit.code}</p>
                    <p className="text-xs text-gray-400">
                      {unit.products?.title || ""}{unit.size ? ` · ${unit.size}` : ""}{unit.color ? ` · ${unit.color}` : ""}
                    </p>
                    <p className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${unit.status === "registered" ? "bg-emerald-500/15 text-emerald-300" : "bg-[#D4AF37]/15 text-[#D4AF37]"}`}>
                      {unit.status === "registered" ? "Registered" : unit.status}
                    </p>
                    <button onClick={() => downloadQr(unit)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#D4AF37]">
                      <Download size={14} aria-hidden /> Download QR
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {tab === "early" ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[420px_1fr]">
            <form onSubmit={saveEarly} className="h-fit rounded-3xl border border-[#d4af37]/40 bg-[#1d0b33] p-6">
              <h2 className="text-2xl" style={{ fontFamily: "var(--font-heading)" }}>New early access</h2>
              <div className="mt-5 space-y-4">
                <div><label className={labelClass} htmlFor="e-product">Product</label>
                  <select id="e-product" required value={earlyForm.product_id} onChange={(e) => setEarlyForm({ ...earlyForm, product_id: e.target.value })} className={inputClass}>
                    <option value="">Select product…</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.code})</option>)}
                  </select></div>
                <div><label className={labelClass} htmlFor="e-start">Starts</label>
                  <input id="e-start" required type="datetime-local" value={earlyForm.starts_at} onChange={(e) => setEarlyForm({ ...earlyForm, starts_at: e.target.value })} className={`${inputClass} [color-scheme:dark]`} /></div>
                <div><label className={labelClass} htmlFor="e-end">Ends</label>
                  <input id="e-end" required type="datetime-local" value={earlyForm.ends_at} onChange={(e) => setEarlyForm({ ...earlyForm, ends_at: e.target.value })} className={`${inputClass} [color-scheme:dark]`} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelClass} htmlFor="e-discount">VIP discount %</label>
                    <input id="e-discount" type="number" min="0" max="90" value={earlyForm.discount_percent} onChange={(e) => setEarlyForm({ ...earlyForm, discount_percent: e.target.value })} className={inputClass} /></div>
                  <div><label className={labelClass} htmlFor="e-priority">Premier priority (hours early)</label>
                    <input id="e-priority" type="number" min="0" value={earlyForm.premier_priority_hours} onChange={(e) => setEarlyForm({ ...earlyForm, premier_priority_hours: e.target.value })} className={inputClass} /></div>
                </div>
                <fieldset>
                  <legend className={labelClass}>Eligible tiers</legend>
                  <label className="mr-5 inline-flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={earlyForm.elite} onChange={(e) => setEarlyForm({ ...earlyForm, elite: e.target.checked })} /> Elite
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={earlyForm.premier} onChange={(e) => setEarlyForm({ ...earlyForm, premier: e.target.checked })} /> Premier
                  </label>
                </fieldset>
                <button className="w-full rounded-full bg-[#d4af37] py-3 font-semibold text-black">Save early access</button>
              </div>
            </form>
            <div className="space-y-4">
              {early.length === 0 ? (
                <p className="rounded-3xl border border-[#262626] bg-[#151515] p-8 text-gray-400">No early-access windows yet.</p>
              ) : early.map((item) => (
                <article key={item.id} className="rounded-3xl border border-[#d4af37]/30 bg-[#1d0b33] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl" style={{ fontFamily: "var(--font-heading)" }}>{item.products?.title || `Product ${item.product_id}`}</h3>
                      <p className="mt-1 text-sm text-gray-300">
                        {new Date(item.starts_at).toLocaleString("en-IN")} – {new Date(item.ends_at).toLocaleString("en-IN")}
                      </p>
                      <p className="text-sm text-gray-300">
                        {item.eligible_tiers.join(" + ")} · {item.discount_percent}% off
                        {item.premier_priority_hours ? ` · Premier ${item.premier_priority_hours}h priority` : ""}
                        {" "}· {item.is_enabled ? "Enabled" : "Disabled"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          await apiFetch(`/api/admin/early-access/${item.id}`, { method: "PATCH", body: JSON.stringify({ is_enabled: !item.is_enabled }) });
                          loadAll();
                        }}
                        className="rounded-full border border-[#d4af37]/60 px-4 py-2 text-sm font-semibold text-[#f3d27a]"
                      >
                        {item.is_enabled ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={async () => {
                          if (!window.confirm("Delete this early-access window?")) return;
                          await apiFetch(`/api/admin/early-access/${item.id}`, { method: "DELETE" });
                          loadAll();
                        }}
                        className="rounded-full border border-red-500/50 px-4 py-2 text-sm text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "registrations" ? (
          <div className="mt-8 space-y-5">
            <div className="max-w-sm">
              <label className={labelClass} htmlFor="reg-filter">Filter by product</label>
              <select id="reg-filter" value={regProductFilter} onChange={(e) => setRegProductFilter(e.target.value)} className={inputClass}>
                <option value="">All products</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.code})</option>)}
              </select>
            </div>
            {filteredRegs.length === 0 ? (
              <p className="rounded-3xl border border-[#262626] bg-[#151515] p-8 text-gray-400">No product registrations yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-[#262626]">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-[#1a1a1a] text-gray-400">
                    <tr>{["Code", "Product", "Customer", "Customer ID", "Size / Colour", "Purchase date", "Registered"].map((h) => (
                      <th key={h} className="px-4 py-3 font-medium">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {filteredRegs.map((r) => (
                      <tr key={r.id} className="border-t border-[#262626] bg-[#121212]">
                        <td className="px-4 py-3 font-semibold tracking-wider">{r.unit_code}</td>
                        <td className="px-4 py-3">{r.product_units?.products?.title || "—"}</td>
                        <td className="px-4 py-3">{r.full_name}</td>
                        <td className="px-4 py-3">{r.customer_id}</td>
                        <td className="px-4 py-3">{[r.product_units?.size, r.product_units?.color].filter(Boolean).join(" / ") || "—"}</td>
                        <td className="px-4 py-3">{r.purchase_date || "—"}</td>
                        <td className="px-4 py-3">{new Date(r.registered_at).toLocaleDateString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}
