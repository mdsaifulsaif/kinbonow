"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import type { IconType } from "react-icons";
import {
  FiArrowRight,
  FiDroplet,
  FiImage,
  FiLayout,
  FiPhone,
  FiShare2,
  FiShoppingBag,
  FiSpeaker,
  FiTarget,
  FiTrash2,
  FiTruck,
  FiUploadCloud,
  FiGift,
} from "react-icons/fi";
import {
  IOfferPopup,
  IStoreSettings,
  useGetOfferPopupQuery,
  useGetStoreSettingsQuery,
  useUpdateOfferPopupMutation,
  useUpdateStoreSettingsMutation,
} from "@/redux/api/settingsApi";
import { useGetCategoriesQuery } from "@/redux/api/categoryApi";
import { useGetAllShippingConfigsQuery, useUpdateShippingConfigMutation } from "@/redux/api/shippingPriceApi";
import { LocalShippingConfig, ShippingSettings } from "./components/ShippingSettings";
import { Field, SectionCard, inputCls } from "./components/ui";

type TextKey = Exclude<keyof IStoreSettings, "socialLinks" | "logo" | "favicon">;
type SocialKey = keyof IStoreSettings["socialLinks"];
type ImageKey = "logo" | "favicon";
type ImageDraft = { file: File | null; preview: string; removed: boolean };

const EMPTY_STORE: IStoreSettings = {
  siteName: "",
  tagline: "",
  logo: "",
  favicon: "",
  email: "",
  phone: "",
  whatsapp: "",
  address: "",
  serviceHours: "",
  announcement: "",
  socialLinks: { facebook: "", instagram: "", youtube: "", tiktok: "" },
};

const NAV: { id: string; label: string; icon: IconType }[] = [
  { id: "store", label: "Store", icon: FiShoppingBag },
  { id: "contact", label: "Contact", icon: FiPhone },
  { id: "announcement", label: "Announcement", icon: FiSpeaker },
  { id: "social", label: "Social links", icon: FiShare2 },
  { id: "delivery", label: "Delivery", icon: FiTruck },
  { id: "popup", label: "Offer popup", icon: FiGift },
];

const MORE_LINKS = [
  { href: "/dashboard/admin/theme", label: "Theme", text: "Colors and fonts", icon: FiDroplet },
  { href: "/dashboard/admin/home-sections", label: "Home page", text: "Sections, banners and order", icon: FiLayout },
  { href: "/dashboard/admin/marketing", label: "Marketing & tracking", text: "Meta, GA4, GTM, TikTok", icon: FiTarget },
];

const SOCIALS: { key: SocialKey; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourpage" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@yourpage" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9\s()-]{5,}$/;
const ANNOUNCEMENT_MAX = 140;

const errorMessage = (error: unknown, fallback: string) =>
  (error as { data?: { message?: string } })?.data?.message || fallback;

// Server এও একই নিয়ম আছে — এখানে আগে দেখিয়ে দেওয়া হয়
const validateStore = (s: IStoreSettings) => {
  const errors: Partial<Record<TextKey | SocialKey, string>> = {};
  if (!s.siteName.trim()) errors.siteName = "Store name is required";
  if (s.email.trim() && !EMAIL_RE.test(s.email.trim())) errors.email = "Enter a valid email address";
  if (s.phone.trim() && !PHONE_RE.test(s.phone.trim())) errors.phone = "Enter a valid phone number";
  if (s.whatsapp.trim() && !PHONE_RE.test(s.whatsapp.trim())) errors.whatsapp = "Enter a valid WhatsApp number";
  if (s.announcement.length > ANNOUNCEMENT_MAX) errors.announcement = `Keep it under ${ANNOUNCEMENT_MAX} characters`;
  for (const { key } of SOCIALS) {
    const url = s.socialLinks[key].trim();
    if (url && !/^https:\/\/\S+$/i.test(url)) errors[key] = "Must start with https://";
  }
  return errors;
};

const toShipping = (data: unknown): LocalShippingConfig => {
  const list = (data as { data?: { type: string; tiers?: LocalShippingConfig["tiers"]; riderCommission?: number }[] })?.data;
  const local = list?.find((item) => item.type === "local");
  return { tiers: local?.tiers || [], riderCommission: local?.riderCommission ?? 70 };
};

const ImagePicker = ({
  label,
  hint,
  current,
  draft,
  onPick,
  onRemove,
  square,
}: {
  label: string;
  hint: string;
  current: string;
  draft: ImageDraft;
  onPick: (file: File) => void;
  onRemove: () => void;
  square?: boolean;
}) => {
  const shown = draft.removed ? "" : draft.preview || current;
  return (
    <div className="flex items-center gap-4">
      <div
        className={`${square ? "w-16" : "w-36"} h-16 shrink-0 rounded-xl border border-dashed border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden`}
      >
        {shown ? <img src={shown} alt={label} className="max-w-full max-h-full object-contain p-1.5" /> : <FiImage className="text-gray-300" size={20} />}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400 mb-2">{hint}</p>
        <div className="flex gap-2">
          <label className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-within:ring-4 focus-within:ring-[color:var(--color-primary)]/10">
            <FiUploadCloud size={13} /> {shown ? "Change" : "Upload"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onPick(file);
                e.target.value = "";
              }}
            />
          </label>
          {shown && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold text-red-500 hover:bg-red-50"
            >
              <FiTrash2 size={13} /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

type PopupDraft = { isActive: boolean; link: string; title: string; startsAt: string; endsAt: string };
const EMPTY_POPUP: PopupDraft = { isActive: false, link: "", title: "", startsAt: "", endsAt: "" };
// date input এর জন্য local তারিখ (UTC না — নইলে বাংলাদেশ সময়ে এক দিন সরে যায়)
const dayOf = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const SAFE_LINK = /^(\/(?!\/)[^\s\\]*|https:\/\/\S+)$/i;
const toPopupDraft = (p?: IOfferPopup): PopupDraft =>
  p ? { isActive: p.isActive, link: p.link, title: p.title, startsAt: dayOf(p.startsAt), endsAt: dayOf(p.endsAt) } : EMPTY_POPUP;
const EMPTY_IMAGE: ImageDraft = { file: null, preview: "", removed: false };

// popup এ click করলে কোথায় যাবে — এক চাপে বসানোর জন্য
const POPUP_LINKS = [
  { label: "On-sale products", link: "/search?onSale=true" },
  { label: "Featured products", link: "/search?filter=featured" },
  { label: "Combo packs", link: "/search?type=combo" },
  { label: "Subscriptions", link: "/#plans" },
];

export default function SettingsPage() {
  const { data: storeRes, isLoading: storeLoading } = useGetStoreSettingsQuery();
  const { data: shippingRes, isLoading: shippingLoading } = useGetAllShippingConfigsQuery({});
  const [updateStore, { isLoading: savingStore }] = useUpdateStoreSettingsMutation();
  const [updateShipping, { isLoading: savingShipping }] = useUpdateShippingConfigMutation();
  const { data: popupRes } = useGetOfferPopupQuery();
  const [updatePopup, { isLoading: savingPopup }] = useUpdateOfferPopupMutation();
  const { data: catRes } = useGetCategoriesQuery({ status: "active", limit: 100 });
  const categories: { _id: string; name: string; slug: string }[] = catRes?.data || [];

  const savedStore = storeRes?.data;
  const savedShipping = useMemo(() => toShipping(shippingRes), [shippingRes]);
  const savedPopup = popupRes?.data;
  const savedPopupDraft = useMemo(() => toPopupDraft(savedPopup), [savedPopup]);
  const [popup, setPopup] = useState<PopupDraft>(EMPTY_POPUP);
  const [popupImage, setPopupImage] = useState<ImageDraft>(EMPTY_IMAGE);

  const [store, setStore] = useState<IStoreSettings>(EMPTY_STORE);
  const [shipping, setShipping] = useState<LocalShippingConfig>({ tiers: [], riderCommission: 70 });
  const [images, setImages] = useState<Record<ImageKey, ImageDraft>>({
    logo: { file: null, preview: "", removed: false },
    favicon: { file: null, preview: "", removed: false },
  });
  const [showErrors, setShowErrors] = useState(false);

  // Server থেকে data এলে (বা save এর পর) form আবার সেই মানে বসে
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (savedStore) setStore(savedStore);
  }, [savedStore]);
  useEffect(() => {
    setShipping(savedShipping);
  }, [savedShipping]);
  useEffect(() => {
    setPopup(savedPopupDraft);
  }, [savedPopupDraft]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // পুরনো preview URL ছেড়ে দেওয়া (বদলালে আর page ছাড়লে)
  const previews = useRef<Record<string, string>>({ logo: "", favicon: "", popup: "" });
  const setPreview = (key: ImageKey | "popup", url: string) => {
    if (previews.current[key]) URL.revokeObjectURL(previews.current[key]);
    previews.current[key] = url;
  };
  useEffect(() => {
    const current = previews.current;
    return () => Object.values(current).forEach((url) => url && URL.revokeObjectURL(url));
  }, []);

  const imagesDirty = images.logo.file || images.logo.removed || images.favicon.file || images.favicon.removed;
  const storeDirty = Boolean(savedStore && (JSON.stringify(store) !== JSON.stringify(savedStore) || imagesDirty));
  const shippingDirty = JSON.stringify(shipping) !== JSON.stringify(savedShipping);
  const popupDirty = Boolean(savedPopup && (JSON.stringify(popup) !== JSON.stringify(savedPopupDraft) || popupImage.file || popupImage.removed));
  const dirty = storeDirty || shippingDirty || popupDirty;
  const saving = savingStore || savingShipping || savingPopup;
  const popupHasImage = !popupImage.removed && Boolean(popupImage.file || savedPopup?.image);
  const errors = validateStore(store);

  const setText = (key: TextKey, value: string) => setStore((prev) => ({ ...prev, [key]: value }));
  const setSocial = (key: SocialKey, value: string) =>
    setStore((prev) => ({ ...prev, socialLinks: { ...prev.socialLinks, [key]: value } }));

  const pickImage = (key: ImageKey, file: File) => {
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    const preview = URL.createObjectURL(file);
    setPreview(key, preview);
    setImages((prev) => ({ ...prev, [key]: { file, preview, removed: false } }));
  };
  const removeImage = (key: ImageKey) => {
    setPreview(key, "");
    setImages((prev) => ({ ...prev, [key]: { file: null, preview: "", removed: true } }));
  };
  const resetImages = () => {
    setPreview("logo", "");
    setPreview("favicon", "");
    setImages({ logo: { file: null, preview: "", removed: false }, favicon: { file: null, preview: "", removed: false } });
  };

  const pickPopupImage = (file: File) => {
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    const preview = URL.createObjectURL(file);
    setPreview("popup", preview);
    setPopupImage({ file, preview, removed: false });
  };
  const resetPopupImage = (removed = false) => {
    setPreview("popup", "");
    setPopupImage({ ...EMPTY_IMAGE, removed });
  };

  const discard = () => {
    if (savedStore) setStore(savedStore);
    setShipping(savedShipping);
    setPopup(savedPopupDraft);
    resetPopupImage();
    resetImages();
    setShowErrors(false);
  };

  const saveStore = async () => {
    const form = new FormData();
    const keys: TextKey[] = ["siteName", "tagline", "email", "phone", "whatsapp", "address", "serviceHours", "announcement"];
    keys.forEach((key) => form.append(key, store[key].trim()));
    form.append("socialLinks", JSON.stringify(store.socialLinks));
    (["logo", "favicon"] as const).forEach((key) => {
      const img = images[key];
      if (img.file) form.append(key, img.file);
      else if (img.removed) form.append(key === "logo" ? "removeLogo" : "removeFavicon", "true");
    });
    await updateStore(form).unwrap();
    resetImages();
  };

  const saveShipping = async () => {
    const tiers = shipping.tiers.map((t) => ({ min: Number(t.min), max: Number(t.max), charge: Number(t.charge) }));
    const riderCommission = Number(shipping.riderCommission);
    if (tiers.length === 0) throw new Error("অন্তত একটা delivery charge tier দিন");
    if (
      shipping.tiers.some((t) => [t.min, t.max, t.charge].some((v) => v === "")) ||
      tiers.some((t) => [t.min, t.max, t.charge].some((n) => !Number.isFinite(n) || n < 0) || t.min > t.max)
    ) {
      throw new Error("Tier এর from/up to/charge ঠিক করুন (from, up to এর চেয়ে বড় হতে পারবে না)");
    }
    if (shipping.riderCommission === "" || !Number.isFinite(riderCommission) || riderCommission < 0 || riderCommission > 100) {
      throw new Error("Rider commission 0 থেকে 100 এর মধ্যে দিন");
    }
    await updateShipping({ type: "local", tiers, riderCommission }).unwrap();
  };

  const savePopup = async () => {
    if (popup.isActive && !popupHasImage) throw new Error("Popup চালু করতে আগে একটা ছবি দিন");
    if (popup.link.trim() && !SAFE_LINK.test(popup.link.trim())) throw new Error("Popup link হবে /search… এর মতো site path বা https:// link");
    if (popup.startsAt && popup.endsAt && popup.endsAt < popup.startsAt) throw new Error("Popup এর শেষ তারিখ শুরুর পরে হতে হবে");
    const form = new FormData();
    form.append("isActive", String(popup.isActive));
    form.append("link", popup.link.trim());
    form.append("title", popup.title.trim());
    // দিনের শুরু থেকে দিনের শেষ পর্যন্ত (local time)
    form.append("startsAt", popup.startsAt ? new Date(`${popup.startsAt}T00:00:00`).toISOString() : "");
    form.append("endsAt", popup.endsAt ? new Date(`${popup.endsAt}T23:59:59`).toISOString() : "");
    if (popupImage.file) form.append("image", popupImage.file);
    else if (popupImage.removed) form.append("removeImage", "true");
    await updatePopup(form).unwrap();
    resetPopupImage();
  };

  const handleSave = async () => {
    if (storeDirty && Object.keys(errors).length) {
      setShowErrors(true);
      toast.error("Please fix the highlighted fields");
      return;
    }
    try {
      if (shippingDirty) await saveShipping();
      if (storeDirty) await saveStore();
      if (popupDirty) await savePopup();
      setShowErrors(false);
      toast.success("Settings saved");
    } catch (error) {
      toast.error(error instanceof Error && !("data" in error) ? error.message : errorMessage(error, "Could not save settings"));
    }
  };

  const err = (key: TextKey | SocialKey) => (showErrors ? errors[key] : undefined);
  const textInput = (key: TextKey, placeholder: string, type = "text") => (
    <input
      id={key}
      type={type}
      className={`${inputCls} ${err(key) ? "!border-red-300" : ""}`}
      value={store[key]}
      placeholder={placeholder}
      aria-invalid={Boolean(err(key))}
      onChange={(e) => setText(key, e.target.value)}
    />
  );

  if (storeLoading || shippingLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-10 w-56 rounded-xl bg-gray-100 animate-pulse" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-48 rounded-2xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="pb-28">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Store settings</h1>
          <p className="text-sm text-gray-500 mt-1">Your store details, contact info and delivery charges, shown across the website.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || saving}
          className="h-11 px-6 rounded-full bg-[var(--color-primary)] text-white text-sm font-semibold shadow-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] items-start">
        {/* বাম পাশের ছোট menu */}
        <nav aria-label="Settings sections" className="lg:sticky lg:top-24 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible -mx-1 px-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 flex items-center gap-2.5 h-10 px-3.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-white hover:text-[var(--color-primary)]"
            >
              <Icon size={16} /> {label}
            </a>
          ))}
          <div className="hidden lg:block mt-4 pt-4 border-t border-gray-200">
            <p className="px-3.5 mb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">More settings</p>
            {MORE_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2.5 h-10 px-3.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-white hover:text-[var(--color-primary)]"
              >
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>
        </nav>

        <div className="space-y-6 min-w-0">
          <SectionCard id="store" icon={FiShoppingBag} title="Store" description="Name, short description and logo.">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Store name" htmlFor="siteName" error={err("siteName")}>
                {textInput("siteName", "ShodaiBari")}
              </Field>
              <Field label="Service hours" htmlFor="serviceHours" hint="Contact page এ দেখায়">
                {textInput("serviceHours", "7 days · 7:00 AM – 10:00 PM")}
              </Field>
              <Field label="Short description" htmlFor="tagline" hint="Footer এ logo এর নিচে দেখায়" className="md:col-span-2">
                <textarea
                  id="tagline"
                  rows={3}
                  maxLength={300}
                  className={`${inputCls} h-auto py-2.5 resize-none`}
                  value={store.tagline}
                  onChange={(e) => setText("tagline", e.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-5 md:grid-cols-2 mt-6 pt-6 border-t border-gray-100">
              <ImagePicker
                label="Logo"
                hint="600 × 130 px (wide) · transparent PNG/SVG · shown 36 px tall in the header"
                current={savedStore?.logo || ""}
                draft={images.logo}
                onPick={(file) => pickImage("logo", file)}
                onRemove={() => removeImage("logo")}
              />
              <ImagePicker
                label="Favicon"
                hint="512 × 512 px square PNG · browser tab and small sidebar icon"
                current={savedStore?.favicon || ""}
                draft={images.favicon}
                onPick={(file) => pickImage("favicon", file)}
                onRemove={() => removeImage("favicon")}
                square
              />
            </div>
          </SectionCard>

          <SectionCard id="contact" icon={FiPhone} title="Contact" description="Shown in the top bar, footer, contact and order pages.">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Phone (helpline)" htmlFor="phone" error={err("phone")}>
                {textInput("phone", "01XXX-XXXXXX", "tel")}
              </Field>
              <Field label="WhatsApp" htmlFor="whatsapp" error={err("whatsapp")}>
                {textInput("whatsapp", "01XXX-XXXXXX", "tel")}
              </Field>
              <Field label="Support email" htmlFor="email" error={err("email")}>
                {textInput("email", "support@example.com", "email")}
              </Field>
              <Field label="Address" htmlFor="address">
                {textInput("address", "Barisal city, Bangladesh")}
              </Field>
            </div>
          </SectionCard>

          <SectionCard id="announcement" icon={FiSpeaker} title="Announcement bar" description="The thin line at the very top of every page.">
            <Field
              label="Message"
              htmlFor="announcement"
              error={err("announcement")}
              hint={`${store.announcement.length}/${ANNOUNCEMENT_MAX} · খালি রাখলে শুধু phone number দেখাবে`}
            >
              {textInput("announcement", "Free delivery on your first order")}
            </Field>
            <div className="mt-4">
              <p className="text-xs font-medium text-gray-400 mb-1.5">Preview</p>
              <div className="rounded-xl bg-[var(--color-primary)] text-white text-[13px] text-center px-4 py-2.5 truncate">
                {store.announcement.trim() && <>{store.announcement.trim()} · </>}
                <span className="font-semibold">{store.phone || "phone"}</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard id="social" icon={FiShare2} title="Social links" description="Empty links are hidden on the website.">
            <div className="grid gap-5 md:grid-cols-2">
              {SOCIALS.map(({ key, label, placeholder }) => (
                <Field key={key} label={label} htmlFor={`social-${key}`} error={err(key)}>
                  <input
                    id={`social-${key}`}
                    type="url"
                    className={`${inputCls} ${err(key) ? "!border-red-300" : ""}`}
                    value={store.socialLinks[key]}
                    placeholder={placeholder}
                    onChange={(e) => setSocial(key, e.target.value)}
                  />
                </Field>
              ))}
            </div>
          </SectionCard>

          <SectionCard id="delivery" icon={FiTruck} title="Delivery" description="Delivery charge inside your service areas, and the rider's share.">
            <ShippingSettings config={shipping} setConfig={setShipping} />
          </SectionCard>

          <SectionCard
            id="popup"
            icon={FiGift}
            title="Offer popup"
            description="প্রথমবার site এ এলে offer এর ছবি দেখায়। ছবিতে click করলে নিচের link এ যায়। একজন একবারই দেখে; নতুন ছবি/link দিলে আবার একবার।"
            action={
              <button
                type="button"
                role="switch"
                aria-checked={popup.isActive}
                aria-label="Show offer popup"
                onClick={() => setPopup((p) => ({ ...p, isActive: !p.isActive }))}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${popup.isActive ? "bg-[var(--color-primary)]" : "bg-gray-200"}`}
              >
                <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${popup.isActive ? "translate-x-[22px]" : "translate-x-0.5"}`} />
              </button>
            }
          >
            <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1.5">Offer image</p>
                <label className="block aspect-square rounded-2xl border border-dashed border-gray-200 bg-gray-50 overflow-hidden cursor-pointer hover:border-[var(--color-primary)] focus-within:ring-4 focus-within:ring-[color:var(--color-primary)]/10">
                  {(!popupImage.removed && (popupImage.preview || savedPopup?.image)) ? (
                    <img src={popupImage.preview || savedPopup?.image} alt="Offer popup" className="w-full h-full object-contain" />
                  ) : (
                    <span className="h-full flex flex-col items-center justify-center gap-2 text-gray-400 text-sm">
                      <FiUploadCloud size={22} /> Upload image
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) pickPopupImage(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                <p className="text-xs text-gray-400 mt-1.5"><b className="text-gray-600">1080 × 1080 px</b> square (or up to 1080 × 1350 tall) · JPG/WebP under 500 KB</p>
                {!popupImage.removed && (popupImage.preview || savedPopup?.image) && (
                  <button type="button" onClick={() => resetPopupImage(true)} className="mt-2 inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold text-red-500 hover:bg-red-50">
                    <FiTrash2 size={13} /> Remove image
                  </button>
                )}
              </div>

              <div className="space-y-5 min-w-0">
                <Field label="Click করলে যাবে" htmlFor="popup-link" hint="Site এর path (যেমন /category/fruits) বা https:// link। খালি রাখলে শুধু ছবি দেখাবে।">
                  <input id="popup-link" className={inputCls} value={popup.link} placeholder="/search?onSale=true" onChange={(e) => setPopup((p) => ({ ...p, link: e.target.value }))} />
                </Field>
                <div className="flex flex-wrap gap-2 -mt-2">
                  {[...POPUP_LINKS, ...categories.map((c) => ({ label: c.name, link: `/category/${c.slug}` }))].map((o) => (
                    <button
                      key={o.link}
                      type="button"
                      onClick={() => setPopup((p) => ({ ...p, link: o.link }))}
                      className={`h-8 px-3 rounded-full text-xs font-semibold border transition-colors ${popup.link === o.link ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "border-gray-200 text-gray-600 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                <Field label="Offer এর নাম" htmlFor="popup-title" hint="ছবির বিবরণ (screen reader ও SEO এর জন্য)">
                  <input id="popup-title" className={inputCls} maxLength={120} value={popup.title} placeholder="Eid offer — 20% off vegetables" onChange={(e) => setPopup((p) => ({ ...p, title: e.target.value }))} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="শুরু (optional)" htmlFor="popup-start">
                    <input id="popup-start" type="date" className={inputCls} value={popup.startsAt} onChange={(e) => setPopup((p) => ({ ...p, startsAt: e.target.value }))} />
                  </Field>
                  <Field label="শেষ (optional)" htmlFor="popup-end" hint="শেষ দিনের রাত ১২টা পর্যন্ত দেখাবে">
                    <input id="popup-end" type="date" className={inputCls} value={popup.endsAt} min={popup.startsAt || undefined} onChange={(e) => setPopup((p) => ({ ...p, endsAt: e.target.value }))} />
                  </Field>
                </div>
                <p className={`text-sm rounded-xl px-4 py-3 ${popup.isActive ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]" : "bg-gray-50 text-gray-500"}`}>
                  {popup.isActive
                    ? popupHasImage
                      ? "চালু — save করার পর নতুন visitor রা এই popup দেখবে।"
                      : "চালু করতে একটা ছবি দিন।"
                    : "বন্ধ — কেউ popup দেখবে না।"}
                </p>
              </div>
            </div>
          </SectionCard>

          <div className="grid gap-3 sm:grid-cols-3 lg:hidden">
            {MORE_LINKS.map(({ href, label, text, icon: Icon }) => (
              <Link key={href} href={href} className="flex items-center gap-3 bg-white rounded-2xl border border-gray-100 p-4 hover:border-[var(--color-primary)]">
                <span className="w-9 h-9 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center">
                  <Icon size={16} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-gray-800">{label}</span>
                  <span className="block text-xs text-gray-400 truncate">{text}</span>
                </span>
                <FiArrowRight className="text-gray-300" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Save না করা পরিবর্তন থাকলে নিচে bar */}
      {dirty && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl">
          <div role="status" className="flex items-center gap-3 rounded-2xl bg-gray-900 text-white pl-5 pr-2 py-2 shadow-2xl">
            <span className="flex-1 text-sm">You have unsaved changes</span>
            <button type="button" onClick={discard} disabled={saving} className="h-9 px-4 rounded-full text-sm font-medium text-gray-300 hover:text-white">
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="h-9 px-5 rounded-full bg-[var(--color-primary)] text-sm font-semibold hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
