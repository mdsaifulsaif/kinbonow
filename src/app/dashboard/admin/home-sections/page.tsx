"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  IBanner,
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useGetAdminBannersQuery,
  useUpdateBannerMutation,
} from "@/redux/api/bannerApi";
import {
  FiArrowDown,
  FiArrowUp,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiLayout,
  FiPlus,
  FiRotateCcw,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import {
  BANNER_VARIANTS,
  BannerVariant,
  IHomeSection,
  IProductTab,
  PRODUCT_SOURCES,
  ProductSource,
  SECTION_TYPES,
  SectionType,
  useCreateHomeSectionMutation,
  useDeleteHomeSectionMutation,
  useGetHomeSectionsQuery,
  useReorderHomeSectionsMutation,
  useResetHomeSectionsMutation,
  useUpdateHomeSectionMutation,
  useUploadHomeImageMutation,
} from "@/redux/api/homeSectionApi";
import { useGetCategoriesQuery } from "@/redux/api/categoryApi";
import { useGetProductsQuery } from "@/redux/api/productApi";
import { useGetSubscriptionPackagesQuery } from "@/redux/api/subscriptionApi";

const TYPE_INFO: Record<SectionType, { label: string; help: string }> = {
  hero: { label: "Hero slider", help: "Slider images and the optional small banner beside the slider." },
  features: { label: "Feature strip", help: "Short promises like “100% fresh” or “Cash on delivery”." },
  categories: { label: "Categories", help: "Active categories as round tiles." },
  products: { label: "Product row", help: "One row of products from a source you choose." },
  productTabs: { label: "Product tabs", help: "Several product groups the customer switches with tabs." },
  banner: { label: "Static banner", help: "A promo banner. Pick a style: split, full image, dark or promo grid." },
  brands: { label: "Brands", help: "Names of active brands." },
  subscriptions: { label: "Subscription plans", help: "Pick 3 packages and the one to highlight as “Most popular”." },
  deliveryCharges: { label: "Delivery charges", help: "Your local shipping tiers." },
  reviews: { label: "Customer reviews", help: "Featured reviews in a slider." },
  coverage: { label: "Delivery areas", help: "Active delivery areas and a request-area button." },
  offers: { label: "Offers (coupons)", help: "Your live coupons as cards with a copy button. Create offers in Coupons — expired or used-up ones hide automatically." },
};

const SOURCE_LABEL: Record<ProductSource, string> = {
  featured: "Featured (product এ Featured চালু)",
  newest: "New arrivals (product এ New Arrival চালু)",
  bestSelling: "Best sellers (সবচেয়ে বেশি বিক্রি)",
  combo: "Combo packs (product type: Combo)",
  onSale: "On sale (sale price কম দেওয়া product)",
  category: "From a category",
  manual: "Pick products by hand",
};

const VARIANT_INFO: Record<BannerVariant, string> = {
  split: "Text on the left, image on the right, soft background",
  full: "One wide image, the whole banner is a link",
  dark: "Big text on a dark color, optional image",
  grid: "Shows your Promotional Banners side by side",
};

const HAS_VIEW_ALL: SectionType[] = ["categories", "products", "productTabs", "offers"];
const HAS_LIMIT: SectionType[] = ["categories", "products", "productTabs", "brands", "reviews", "offers"];
const HAS_HEADING: SectionType[] = [
  "categories", "products", "productTabs", "banner", "brands", "subscriptions", "deliveryCharges", "reviews", "coverage", "offers",
];

type Draft = Omit<IHomeSection, "_id" | "order"> & { _id?: string };

const emptyDraft = (type: SectionType): Draft => ({
  type,
  title: "",
  eyebrow: "",
  subtitle: "",
  viewAllLabel: "",
  viewAllLink: "",
  source: "featured",
  category: "",
  products: [],
  limit: type === "categories" ? 10 : type === "productTabs" ? 12 : 6,
  tabs: type === "productTabs" ? [{ label: "Featured", source: "featured", products: [] }] : [],
  features: type === "features" ? [{ title: "", text: "" }] : [],
  plans: [],
  highlightPlan: "",
  variant: "split",
  image: "",
  mobileImage: "",
  link: "",
  buttonLabel: "",
  secondaryLabel: "",
  secondaryLink: "",
  bgColor: "",
  isActive: true,
});

const inputCls =
  "w-full px-3 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:border-[var(--color-primary)] bg-white";
const labelCls = "block text-xs font-semibold text-gray-600 mb-1";

type Named = { _id: string; name: string; thumbnail?: string };

const errorMessage = (error: unknown, fallback: string) =>
  (error as { data?: { message?: string } })?.data?.message || fallback;

// ---------- ছোট অংশগুলো ----------

const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <label className="block">
    <span className={labelCls}>{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-gray-400 mt-1">{hint}</span>}
  </label>
);

const ImageInput = ({ label, value, onChange, hint }: { label: string; value: string; onChange: (url: string) => void; hint?: string }) => {
  const [upload, { isLoading }] = useUploadHomeImageMutation();
  const handleFile = async (file?: File) => {
    if (!file) return;
    const form = new FormData();
    form.append("image", file);
    try {
      const res = await upload(form).unwrap();
      onChange(res.data.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(errorMessage(error, "Upload failed"));
    }
  };
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {hint && <span className="block text-[11px] text-gray-500 -mt-0.5 mb-1.5">{hint}</span>}
      <div className="flex gap-3 items-start">
        <div className="w-28 h-16 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center text-gray-300">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : <FiLayout />}
        </div>
        <div className="flex-1 space-y-2">
          <input className={inputCls} placeholder="https://… or upload" value={value} onChange={(e) => onChange(e.target.value)} />
          <div className="flex gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50">
              <FiUploadCloud size={13} /> {isLoading ? "Uploading…" : "Upload"}
              <input type="file" accept="image/*" className="hidden" disabled={isLoading} onChange={(e) => handleFile(e.target.files?.[0])} />
            </label>
            {value && (
              <button type="button" onClick={() => onChange("")} className="px-3 py-1.5 text-xs font-semibold rounded-lg text-red-600 hover:bg-red-50">
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- Hero slider এর slide গুলো (আগে আলাদা "Hero Banners" page এ ছিল) ----------
// slide এর পরিবর্তন সাথে সাথে save হয় — section এর Save বাটন লাগে না

type SlideDraft = { _id?: string; title: string; image: string; mobileImage: string; link: string; isActive: boolean };
const emptySlide: SlideDraft = { title: "", image: "", mobileImage: "", link: "", isActive: true };

const HeroSlides = () => {
  const { data, isLoading } = useGetAdminBannersQuery();
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation();
  const [deleteBanner] = useDeleteBannerMutation();
  const [editing, setEditing] = useState<SlideDraft | null>(null);

  const slides: IBanner[] = [...(data?.data || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const saveSlide = async () => {
    if (!editing) return;
    if (!editing.image.trim()) return toast.error("Add the slide image (2040 × 600 px)");
    const body = {
      title: editing.title.trim(),
      image: editing.image.trim(),
      mobileImage: editing.mobileImage.trim(),
      link: editing.link.trim(),
      isActive: editing.isActive,
    };
    try {
      if (editing._id) await updateBanner({ id: editing._id, data: body }).unwrap();
      else await createBanner({ ...body, order: slides.length + 1 }).unwrap();
      toast.success(editing._id ? "Slide updated" : "Slide added");
      setEditing(null);
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the slide"));
    }
  };

  const toggle = async (slide: IBanner) => {
    try {
      await updateBanner({ id: slide._id, data: { isActive: !slide.isActive } }).unwrap();
    } catch (error) {
      toast.error(errorMessage(error, "Could not update the slide"));
    }
  };

  // ক্রম বদলালে সবগুলোকে 1, 2, 3… করে দেওয়া হয়, যাতে একই order দুবার না থাকে
  const move = async (index: number, dir: -1 | 1) => {
    const next = [...slides];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    try {
      await Promise.all(
        next.map((slide, i) => (slide.order === i + 1 ? null : updateBanner({ id: slide._id, data: { order: i + 1 } }).unwrap())),
      );
    } catch (error) {
      toast.error(errorMessage(error, "Could not reorder"));
    }
  };

  const remove = async (slide: IBanner) => {
    if (!confirm("Delete this slide?")) return;
    try {
      await deleteBanner(slide._id).unwrap();
      toast.success("Slide deleted");
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete the slide"));
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-gray-900">Slider images</div>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Size <b>2040 × 600 px</b>. On phones only the middle <b>1200 × 600</b> shows — keep text in the middle. 2+ active slides slide automatically. Changes here save right away.
          </p>
        </div>
        {!editing && (
          <button type="button" onClick={() => setEditing({ ...emptySlide })} className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-[var(--color-primary)] text-white">
            <FiPlus size={13} /> Add slide
          </button>
        )}
      </div>

      {editing && (
        <div className="rounded-xl bg-[var(--color-page)] p-3 space-y-3">
          <ImageInput label="Slide image *" hint="2040 × 600 px (3.4 : 1)" value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
          <ImageInput label="Phone image (optional)" hint="1080 × 540 px (2 : 1) — empty = middle of the slide image" value={editing.mobileImage} onChange={(mobileImage) => setEditing({ ...editing, mobileImage })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Title (for screen readers)"><input className={inputCls} maxLength={120} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="Link" hint="Empty = not clickable"><input className={inputCls} placeholder="/category/vegetables" value={editing.link} onChange={(e) => setEditing({ ...editing, link: e.target.value })} /></Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
            Show this slide
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200">Cancel</button>
            <button type="button" onClick={saveSlide} disabled={creating || updating} className="px-4 py-1.5 text-xs font-bold rounded-lg bg-[var(--color-primary)] text-white disabled:opacity-50">
              {creating || updating ? "Saving…" : editing._id ? "Save slide" : "Add slide"}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="text-xs text-gray-400">Loading slides…</p>
      ) : slides.length === 0 ? (
        <p className="text-xs text-gray-500">No slides yet — the home page shows a default image.</p>
      ) : (
        <ul className="space-y-2">
          {slides.map((slide, i) => (
            <li key={slide._id} className={`flex items-center gap-3 rounded-xl border border-gray-200 p-2 ${slide.isActive ? "" : "opacity-60"}`}>
              <img src={slide.image} alt="" className="w-28 aspect-[34/10] rounded-lg object-cover bg-gray-100 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-900 truncate">{slide.title || `Slide ${i + 1}`}</div>
                <div className="text-[11px] text-gray-500 truncate">
                  {slide.link || "No link"}{slide.mobileImage ? " · phone image" : ""}{slide.isActive ? "" : " · hidden"}
                </div>
              </div>
              <div className="flex items-center gap-0.5 shrink-0">
                <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30"><FiArrowUp size={14} /></button>
                <button type="button" title="Move down" disabled={i === slides.length - 1} onClick={() => move(i, 1)} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30"><FiArrowDown size={14} /></button>
                <button type="button" title={slide.isActive ? "Hide" : "Show"} onClick={() => toggle(slide)} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100">{slide.isActive ? <FiEye size={14} /> : <FiEyeOff size={14} />}</button>
                <button
                  type="button"
                  title="Edit"
                  onClick={() => setEditing({ _id: slide._id, title: slide.title || "", image: slide.image, mobileImage: slide.mobileImage || "", link: slide.link || "", isActive: slide.isActive })}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                >
                  <FiEdit2 size={14} />
                </button>
                <button type="button" title="Delete" onClick={() => remove(slide)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"><FiTrash2 size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ProductPicker = ({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) => {
  const [search, setSearch] = useState("");
  const { data: found } = useGetProductsQuery({ searchTerm: search.trim(), limit: 8, status: "active" }, { skip: !search.trim() });
  const { data: picked } = useGetProductsQuery({ ids: value.join(","), limit: 30 }, { skip: !value.length });
  const names = new Map<string, string>(((picked?.data || []) as Named[]).map((p) => [String(p._id), p.name]));
  const move = (index: number, dir: -1 | 1) => {
    const next = [...value];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      <span className={labelCls}>Products (shown in this order)</span>
      {value.length > 0 && (
        <ul className="space-y-1">
          {value.map((id, index) => (
            <li key={id} className="flex items-center gap-2 text-sm bg-gray-50 rounded-lg px-3 py-1.5">
              <span className="flex-1 truncate">{names.get(id) || id}</span>
              <button type="button" onClick={() => move(index, -1)} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Move up"><FiArrowUp size={13} /></button>
              <button type="button" onClick={() => move(index, 1)} className="p-1 text-gray-400 hover:text-gray-700" aria-label="Move down"><FiArrowDown size={13} /></button>
              <button type="button" onClick={() => onChange(value.filter((v) => v !== id))} className="p-1 text-red-500" aria-label="Remove"><FiX size={13} /></button>
            </li>
          ))}
        </ul>
      )}
      <input className={inputCls} placeholder="Search a product to add…" value={search} onChange={(e) => setSearch(e.target.value)} />
      {search.trim() && (
        <div className="border border-gray-100 rounded-xl divide-y divide-gray-50 max-h-48 overflow-y-auto">
          {((found?.data || []) as Named[]).map((p) => {
            const id = String(p._id);
            const added = value.includes(id);
            return (
              <button
                key={id}
                type="button"
                disabled={added || value.length >= 30}
                onClick={() => onChange([...value, id])}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-gray-50 disabled:opacity-40"
              >
                {p.thumbnail && <img src={p.thumbnail} alt="" className="w-8 h-8 rounded object-cover" />}
                <span className="flex-1 truncate">{p.name}</span>
                <span className="text-xs text-gray-400">{added ? "Added" : "Add"}</span>
              </button>
            );
          })}
          {found && !found.data?.length && <p className="px-3 py-2 text-xs text-gray-400">No products found</p>}
        </div>
      )}
    </div>
  );
};

const SourceFields = ({
  value,
  onChange,
  categories,
}: {
  value: { source: ProductSource; category?: string; products: string[] };
  onChange: (next: Partial<{ source: ProductSource; category: string; products: string[] }>) => void;
  categories: Named[];
}) => (
  <div className="space-y-3">
    <Field label="Products come from">
      <select className={inputCls} value={value.source} onChange={(e) => onChange({ source: e.target.value as ProductSource })}>
        {PRODUCT_SOURCES.map((s) => <option key={s} value={s}>{SOURCE_LABEL[s]}</option>)}
      </select>
    </Field>
    {value.source === "category" && (
      <Field label="Category">
        <select className={inputCls} value={value.category || ""} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="">Select a category</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </Field>
    )}
    {value.source === "manual" && <ProductPicker value={value.products} onChange={(products) => onChange({ products })} />}
  </div>
);

const PlanPicker = ({
  plans,
  highlight,
  onChange,
}: {
  plans: string[];
  highlight: string;
  onChange: (next: { plans?: string[]; highlightPlan?: string }) => void;
}) => {
  const { data } = useGetSubscriptionPackagesQuery({ limit: 100 });
  const all = (data?.data || []) as unknown as { _id: string; name: string; status?: string; subscriptionPrice?: number }[];
  const toggle = (id: string) => {
    if (plans.includes(id)) {
      onChange({ plans: plans.filter((p) => p !== id), highlightPlan: highlight === id ? "" : highlight });
    } else if (plans.length < 3) {
      onChange({ plans: [...plans, id] });
    } else {
      toast.error("You can show 3 plans. Remove one first.");
    }
  };
  return (
    <div className="space-y-2">
      <span className={labelCls}>Plans to show ({plans.length}/3) · click the star to highlight one</span>
      <p className="text-[11px] text-gray-400">None picked = the first 3 active packages (pinned first).</p>
      <ul className="border border-gray-100 rounded-xl divide-y divide-gray-50 max-h-72 overflow-y-auto">
        {all.map((pkg) => {
          const on = plans.includes(pkg._id);
          const position = plans.indexOf(pkg._id);
          return (
            <li key={pkg._id} className={`flex items-center gap-3 px-3 py-2 text-sm ${pkg.status === "inactive" ? "opacity-50" : ""}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(pkg._id)} aria-label={`Show ${pkg.name}`} />
              <span className="flex-1 truncate">
                {on && <span className="text-xs font-mono text-gray-400 mr-1">#{position + 1}</span>}
                {pkg.name}
                {pkg.status === "inactive" && <span className="text-xs text-gray-400"> (inactive)</span>}
              </span>
              <span className="text-xs text-gray-400">৳{pkg.subscriptionPrice ?? 0}</span>
              <button
                type="button"
                disabled={!on}
                onClick={() => onChange({ highlightPlan: highlight === pkg._id ? "" : pkg._id })}
                className={`px-2 text-lg leading-none disabled:opacity-20 ${highlight === pkg._id ? "text-amber-500" : "text-gray-300"}`}
                aria-label={`Highlight ${pkg.name}`}
                title="Highlight as Most popular"
              >★</button>
            </li>
          );
        })}
        {!all.length && <li className="px-3 py-2 text-xs text-gray-400">No subscription packages yet</li>}
      </ul>
    </div>
  );
};

// ---------- সম্পাদনার ফর্ম ----------

const SectionEditor = ({ initial, onClose }: { initial: Draft; onClose: () => void }) => {
  const [draft, setDraft] = useState<Draft>(initial);
  const [createSection, { isLoading: creating }] = useCreateHomeSectionMutation();
  const [updateSection, { isLoading: updating }] = useUpdateHomeSectionMutation();
  const { data: catRes } = useGetCategoriesQuery({ limit: 200 });
  const categories: Named[] = catRes?.data || [];
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const type = draft.type;

  const setTab = (index: number, patch: Partial<IProductTab>) =>
    set({ tabs: draft.tabs.map((tab, i) => (i === index ? { ...tab, ...patch } : tab)) });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { _id, ...body } = draft;
    // ফাঁকা category = null (server মুছে দেয়); edit এ type পাঠানো হয় না
    const payload = {
      ...body,
      type: _id ? undefined : body.type,
      category: body.category || null,
      highlightPlan: body.highlightPlan || null,
      tabs: body.tabs.map((tab) => ({ ...tab, category: tab.category || null })),
    } as unknown as Partial<IHomeSection>;
    try {
      if (_id) {
        await updateSection({ id: _id, data: payload }).unwrap();
        toast.success("Section saved");
      } else {
        await createSection(payload).unwrap();
        toast.success("Section added");
      }
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the section"));
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/40 flex items-start justify-center overflow-y-auto p-4">
      <form onSubmit={save} className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-xl">
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">{draft._id ? "Edit" : "Add"} · {TYPE_INFO[type].label}</h2>
            <p className="text-xs text-gray-500 mt-1">{TYPE_INFO[type].help}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100" aria-label="Close"><FiX /></button>
        </div>

        <div className="p-5 space-y-4">
          {type === "banner" && (
            <Field label="Banner style">
              <div className="grid grid-cols-2 gap-2">
                {BANNER_VARIANTS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => set({ variant: v })}
                    className={`text-left p-3 rounded-xl border text-xs ${draft.variant === v ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5" : "border-gray-200"}`}
                  >
                    <span className="block font-bold text-gray-800 capitalize">{v}</span>
                    <span className="text-gray-500">{VARIANT_INFO[v]}</span>
                  </button>
                ))}
              </div>
            </Field>
          )}

          {(HAS_HEADING.includes(type) || type === "features") && !(type === "banner" && draft.variant === "grid") && (
            <div className="grid sm:grid-cols-2 gap-3">
              {type !== "features" && (
                <Field label="Small label above the title">
                  <input className={inputCls} value={draft.eyebrow} onChange={(e) => set({ eyebrow: e.target.value })} maxLength={60} />
                </Field>
              )}
              <Field label={type === "features" ? "Name (only shown here)" : "Title"}>
                <input className={inputCls} value={draft.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} />
              </Field>
            </div>
          )}

          {["banner", "subscriptions", "deliveryCharges", "coverage"].includes(type) && !(type === "banner" && draft.variant === "grid") && (
            <Field label="Text">
              <textarea className={inputCls} rows={2} value={draft.subtitle} onChange={(e) => set({ subtitle: e.target.value })} maxLength={300} />
            </Field>
          )}

          {type === "features" && (
            <div className="space-y-2">
              <span className={labelCls}>Items (up to 6)</span>
              {draft.features.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <input className={inputCls} placeholder="Title, e.g. Fast delivery" value={item.title} maxLength={40}
                    onChange={(e) => set({ features: draft.features.map((f, i) => (i === index ? { ...f, title: e.target.value } : f)) })} />
                  <input className={inputCls} placeholder="Short text" value={item.text || ""} maxLength={80}
                    onChange={(e) => set({ features: draft.features.map((f, i) => (i === index ? { ...f, text: e.target.value } : f)) })} />
                  <button type="button" onClick={() => set({ features: draft.features.filter((_, i) => i !== index) })} className="px-2 text-red-500" aria-label="Remove item"><FiX /></button>
                </div>
              ))}
              {draft.features.length < 6 && (
                <button type="button" onClick={() => set({ features: [...draft.features, { title: "", text: "" }] })} className="text-xs font-semibold text-[var(--color-primary)]">+ Add item</button>
              )}
            </div>
          )}

          {type === "products" && (
            <SourceFields
              value={draft}
              categories={categories}
              onChange={(patch) => set(patch as Partial<Draft>)}
            />
          )}

          {type === "subscriptions" && (
            <PlanPicker plans={draft.plans} highlight={draft.highlightPlan || ""} onChange={(patch) => set(patch as Partial<Draft>)} />
          )}

          {type === "productTabs" && (
            <div className="space-y-3">
              <span className={labelCls}>Tabs (up to 5)</span>
              {draft.tabs.map((tab, index) => (
                <div key={index} className="border border-gray-100 rounded-xl p-3 space-y-3">
                  <div className="flex gap-2">
                    <input className={inputCls} placeholder="Tab name" value={tab.label} maxLength={30} onChange={(e) => setTab(index, { label: e.target.value })} />
                    <button type="button" onClick={() => set({ tabs: draft.tabs.filter((_, i) => i !== index) })} className="px-2 text-red-500" aria-label="Remove tab"><FiX /></button>
                  </div>
                  <SourceFields value={tab} categories={categories} onChange={(patch) => setTab(index, patch)} />
                </div>
              ))}
              {draft.tabs.length < 5 && (
                <button type="button" onClick={() => set({ tabs: [...draft.tabs, { label: "", source: "featured", products: [] }] })} className="text-xs font-semibold text-[var(--color-primary)]">+ Add tab</button>
              )}
            </div>
          )}

          {HAS_LIMIT.includes(type) && (
            <Field label="How many to show" hint="Desktop এ এক সারিতে ৬টা দেখায় — ৬ বা ১২ দিলে সারি পূর্ণ থাকে (1–30)">
              <input type="number" min={1} max={30} className={inputCls} value={draft.limit} onChange={(e) => set({ limit: Number(e.target.value) })} />
            </Field>
          )}

          {HAS_VIEW_ALL.includes(type) && (
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="“View all” text"><input className={inputCls} value={draft.viewAllLabel} maxLength={40} onChange={(e) => set({ viewAllLabel: e.target.value })} /></Field>
              <Field label="“View all” link" hint="Empty = picked automatically"><input className={inputCls} placeholder="/search" value={draft.viewAllLink} onChange={(e) => set({ viewAllLink: e.target.value })} /></Field>
            </div>
          )}

          {type === "hero" && <HeroSlides />}

          {(type === "hero" || (type === "banner" && draft.variant !== "grid")) && (
            <>
              <ImageInput
                label={type === "hero" ? "Side banner image (optional)" : "Image"}
                hint={
                  type === "hero"
                    ? "Size: 680 × 600 px. A smaller banner beside the slider, only on large screens (laptop/desktop). Empty = the slider uses the full width."
                    : draft.variant === "full"
                      ? "Size: 2400 × 600 px (4:1) · the whole image shows, nothing is cut"
                      : "Size: 1200 × 800 px (3:2) · shown next to the text"
                }
                value={draft.image || ""}
                onChange={(image) => set({ image })}
              />
              {type === "banner" && draft.variant === "full" && (
                <ImageInput label="Mobile image (optional)" hint="1080 × 675 px (16:10) · empty = the wide image is shown smaller on phones" value={draft.mobileImage || ""} onChange={(mobileImage) => set({ mobileImage })} />
              )}
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label={type === "hero" ? "Label on side banner" : "Button text"}><input className={inputCls} value={draft.buttonLabel} maxLength={60} onChange={(e) => set({ buttonLabel: e.target.value })} /></Field>
                <Field label="Link"><input className={inputCls} placeholder="/category/vegetables" value={draft.link} onChange={(e) => set({ link: e.target.value })} /></Field>
              </div>
              {type === "banner" && draft.variant !== "full" && (
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label="Second link text"><input className={inputCls} value={draft.secondaryLabel} maxLength={40} onChange={(e) => set({ secondaryLabel: e.target.value })} /></Field>
                  <Field label="Second link"><input className={inputCls} value={draft.secondaryLink} onChange={(e) => set({ secondaryLink: e.target.value })} /></Field>
                  <Field label="Background color">
                    <div className="flex gap-2">
                      <input type="color" className="h-9 w-10 rounded border border-gray-200" value={draft.bgColor || (draft.variant === "dark" ? "#1F4D3A" : "#E6EBDD")} onChange={(e) => set({ bgColor: e.target.value })} />
                      <input className={inputCls} placeholder="default" value={draft.bgColor} maxLength={7} onChange={(e) => set({ bgColor: e.target.value })} />
                    </div>
                  </Field>
                </div>
              )}
            </>
          )}

          {type === "banner" && draft.variant === "grid" && (
            <p className="text-xs text-gray-500 bg-gray-50 rounded-xl p-3">
              This style shows your active banners from <Link href="/dashboard/admin/promotional-banners" className="font-semibold text-[var(--color-primary)]">Promotional Banners</Link>.
            </p>
          )}


          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={draft.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            Show on the home page
          </label>
        </div>

        <div className="flex justify-end gap-2 p-5 border-t border-gray-100">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200">Cancel</button>
          <button type="submit" disabled={creating || updating} className="px-5 py-2 text-sm font-bold rounded-xl bg-[var(--color-primary)] text-white disabled:opacity-50">
            {creating || updating ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
};

// ---------- পেজ ----------

export default function HomeSectionsPage() {
  const { data, isLoading } = useGetHomeSectionsQuery();
  const [updateSection] = useUpdateHomeSectionMutation();
  const [reorder, { isLoading: reordering }] = useReorderHomeSectionsMutation();
  const [deleteSection] = useDeleteHomeSectionMutation();
  const [reset, { isLoading: resetting }] = useResetHomeSectionsMutation();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [picking, setPicking] = useState(false);

  const sections = useMemo(() => [...(data?.data || [])].sort((a, b) => a.order - b.order), [data]);

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    try {
      await reorder(next.map((s, i) => ({ id: s._id, order: i }))).unwrap();
    } catch (error) {
      toast.error(errorMessage(error, "Could not change the order"));
    }
  };

  const toggle = async (section: IHomeSection) => {
    try {
      await updateSection({ id: section._id, data: { isActive: !section.isActive } }).unwrap();
    } catch (error) {
      toast.error(errorMessage(error, "Could not update"));
    }
  };

  const remove = async (section: IHomeSection) => {
    if (!window.confirm(`Delete the “${section.title || TYPE_INFO[section.type].label}” section? This cannot be undone.`)) return;
    try {
      await deleteSection(section._id).unwrap();
      toast.success("Section deleted");
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete"));
    }
  };

  const resetAll = async () => {
    if (!window.confirm("Replace every section with the default home page layout? Your current sections will be deleted.")) return;
    try {
      await reset().unwrap();
      toast.success("Home page reset");
    } catch (error) {
      toast.error(errorMessage(error, "Could not reset"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FiLayout className="text-[var(--color-primary)]" /> Home Page Sections
          </h1>
          <p className="text-xs text-gray-500 mt-1">Add, hide, edit and reorder what customers see on the home page. Changes go live within a minute.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={resetAll} disabled={resetting} className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border border-gray-200 hover:bg-gray-50 disabled:opacity-50">
            <FiRotateCcw size={14} /> Reset to default
          </button>
          <button onClick={() => setPicking(true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] text-white text-xs font-bold rounded-xl hover:opacity-90">
            <FiPlus size={16} /> Add section
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <p className="p-12 text-center text-xs text-gray-400">Loading sections…</p>
        ) : sections.length === 0 ? (
          <p className="p-12 text-center text-sm text-gray-500">No sections yet. Add one or reset to the default layout.</p>
        ) : (
          <ol className="divide-y divide-gray-100">
            {sections.map((section, index) => (
              <li key={section._id} className={`p-4 flex items-center gap-4 ${section.isActive ? "" : "opacity-60"}`}>
                <span className="w-7 text-center text-xs font-mono text-gray-400">{index + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">{TYPE_INFO[section.type].label}</span>
                    {section.type === "banner" && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 capitalize">{section.variant}</span>}
                    {!section.isActive && <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-500">Hidden</span>}
                  </div>
                  <p className="text-sm font-semibold text-gray-900 truncate mt-1">{section.title || section.eyebrow || TYPE_INFO[section.type].label}</p>
                  {(section.type === "products") && <p className="text-xs text-gray-400">{SOURCE_LABEL[section.source]} · {section.limit} items</p>}
                  {(section.type === "productTabs") && <p className="text-xs text-gray-400">{section.tabs.map((t) => t.label).join(" · ")}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => move(index, -1)} disabled={index === 0 || reordering} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30" aria-label="Move up"><FiArrowUp size={15} /></button>
                  <button onClick={() => move(index, 1)} disabled={index === sections.length - 1 || reordering} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30" aria-label="Move down"><FiArrowDown size={15} /></button>
                  <button onClick={() => toggle(section)} className="p-2 rounded-lg hover:bg-gray-100" aria-label={section.isActive ? "Hide" : "Show"} title={section.isActive ? "Hide" : "Show"}>
                    {section.isActive ? <FiEye size={15} /> : <FiEyeOff size={15} />}
                  </button>
                  <button
                    onClick={() => setEditing({ ...emptyDraft(section.type), ...section, category: section.category || "", plans: section.plans || [], highlightPlan: section.highlightPlan || "" })}
                    className="p-2 rounded-lg hover:bg-gray-100" aria-label="Edit"
                  ><FiEdit2 size={15} /></button>
                  <button onClick={() => remove(section)} className="p-2 rounded-lg text-red-500 hover:bg-red-50" aria-label="Delete"><FiTrash2 size={15} /></button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {picking && (
        <div className="fixed inset-0 z-[200] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-bold">Choose a section type</h2>
              <button onClick={() => setPicking(false)} className="p-2 rounded-lg hover:bg-gray-100" aria-label="Close"><FiX /></button>
            </div>
            <div className="p-5 grid sm:grid-cols-2 gap-2">
              {SECTION_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => { setPicking(false); setEditing(emptyDraft(type)); }}
                  className="text-left p-3 rounded-xl border border-gray-200 hover:border-[var(--color-primary)]"
                >
                  <span className="block text-sm font-bold text-gray-800">{TYPE_INFO[type].label}</span>
                  <span className="text-xs text-gray-500">{TYPE_INFO[type].help}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {editing && <SectionEditor initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
