"use client";

// src/components/ads/AdForm.tsx
// Fully dynamic for Ghana 🇬🇭 and Nigeria 🇳🇬.
// All country-specific content (regions, currency, phone format, placeholders,
// city examples, address examples) switches with the active country from
// useViewCountry — no stale user.currency reads.

import React, { useState, useCallback, useEffect, useRef, memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  Camera,
  Globe,
  Home,
  Wrench,
  Sparkles,
  Shirt,
  Pill,
  Truck,
  ImageOff,
  AlertTriangle,
  X,
  UtensilsCrossed,
  CheckCircle2,
  MapPin,
  BedDouble,
  Navigation,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Sofa,
  ShoppingBag,
} from "lucide-react";
import { AdFormData, EMPTY_AD_FORM } from "@/src/types/adForm.types";
import {
  AdCondition,
  Negotiable,
  DeliveryOption,
  AdCurrency,
  AdImage,
} from "@/src/types/ad.types";
import { useAppSelector } from "@/src/app/redux";
import { useViewCountry } from "@/src/hooks/useViewCountry";
import { useRouter } from "next/navigation";
import axiosInstance from "@/src/lib/api/axios";

// ── Country config — everything that differs between Ghana and Nigeria ──────
const COUNTRY_CONFIG = {
  Ghana: {
    currency: "GHS" as AdCurrency,
    sym: "₵",
    flag: "GH 🇬🇭", // fallback text if emoji fails
    regionLabel: "Region",
    regionPlaceholder: "Select region",
    regions: [
      "Greater Accra",
      "Ashanti",
      "Western",
      "Eastern",
      "Central",
      "Northern",
      "Upper East",
      "Upper West",
      "Volta",
      "Brong-Ahafo",
      "Western North",
      "Ahafo",
      "Bono East",
      "Oti",
      "North East",
      "Savannah",
    ],
    cityPlaceholder: "e.g. Tema, Labone, Kumasi",
    addressPlaceholder: "e.g. Near Accra Mall, Spintex Road",
    phonePlaceholder: "+233 244 000 000",
    whatsappPlaceholder: "+233 244 000 000",
    deliveryNotePlaceholder: "e.g. Free in Accra",
  },
  Nigeria: {
    currency: "NGN" as AdCurrency,
    sym: "₦",
    flag: "NG 🇳🇬", // fallback text if emoji fails
    regionLabel: "State",
    regionPlaceholder: "Select state",
    regions: [
      "Lagos",
      "Abuja FCT",
      "Kano",
      "Oyo",
      "Rivers",
      "Kaduna",
      "Delta",
      "Ogun",
      "Anambra",
      "Imo",
      "Plateau",
      "Edo",
      "Borno",
      "Enugu",
      "Katsina",
      "Adamawa",
      "Cross River",
      "Akwa Ibom",
      "Sokoto",
      "Kwara",
      "Osun",
      "Ondo",
      "Bauchi",
      "Niger",
      "Gombe",
      "Kebbi",
      "Zamfara",
      "Yobe",
      "Taraba",
      "Ebonyi",
      "Ekiti",
      "Nassarawa",
      "Bayelsa",
      "Jigawa",
      "Benue",
      "Abia",
      "Kogi",
    ],
    cityPlaceholder: "e.g. Ikeja, Lekki, Victoria Island",
    addressPlaceholder: "e.g. Near Ikeja City Mall, Allen Avenue",
    phonePlaceholder: "+234 801 000 0000",
    whatsappPlaceholder: "+234 801 000 0000",
    deliveryNotePlaceholder: "e.g. Free on Lagos Island",
  },
} as const;

// ── Step config ─────────────────────────────────────────────────────────────
const STEPS = [
  "Basic info",
  "Photos",
  "Pricing & Delivery",
  "Location & Contact",
];

// Pull from shared constants — single source of truth
import {
  CATEGORIES,
  SUBCATEGORIES,
  CATEGORY_FIELDS,
  BEDROOM_OPTIONS,
  getSubcategories,
} from "./ad.constants";
import { uploadManyToCloudinary } from "@/src/utils/uploadToCloudinary";
import DeliveryOnboarding from "./DeliveryOnboarding";
import PharmacyOnboarding from "./PharmacyOnboarding";

const MAIN_CATEGORIES = [
  {
    id: "ecommerce",
    label: "E-Commerce shop",
    hint: "Phones, fashion, home, anything",
    icon: <ShoppingBag size={18} className="text-emerald-600" />,
  },
  {
    id: "food",
    label: "Food",
    hint: "Meals, catering, restaurants",
    icon: <UtensilsCrossed size={18} className="text-orange-500" />,
  },
  {
    id: "apartments",
    label: "SmileStays",
    hint: "Short stays & hotels — booked by the night",
    icon: <Home size={18} className="text-teal-600" />,
  },
  {
    id: "real-estate",
    label: "Real Estate",
    hint: "Houses & flats for rent or sale, land",
    icon: <Home size={18} className="text-blue-600" />,
  },
  {
    id: "marketplace",
    label: "Marketplace",
    hint: "Vehicles, jobs, second-hand",
    icon: <Sparkles size={18} className="text-yellow-600" />,
  },
  {
    id: "services",
    label: "Services",
    hint: "Repairs, cleaning, trades",
    icon: <Wrench size={18} className="text-gray-500" />,
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    hint: "Medicine, health products",
    icon: <Pill size={18} className="text-blue-600" />,
  },
  {
    id: "delivery",
    label: "Delivery",
    hint: "Riders, courier services",
    icon: <Truck size={18} className="text-gray-700" />,
  },
];


const CONDITIONS: { id: AdCondition; label: string; icon: React.ReactNode }[] =
  [
    {
      id: "brand_new",
      label: "Brand new",
      icon: <Sparkles size={15} className="text-yellow-500" />,
    },
    {
      id: "foreign_used",
      label: "Foreign used",
      icon: <Globe size={15} className="text-blue-500" />,
    },
    {
      id: "local_used",
      label: "Local used",
      icon: <Home size={15} className="text-gray-500" />,
    },
    {
      id: "refurbished",
      label: "Refurbished",
      icon: <Wrench size={15} className="text-green-500" />,
    },
  ];

// ── Styles ──────────────────────────────────────────────────────────────────
const inputBase =
  "w-full border rounded-xl px-4 py-2.5 text-sm text-gray-800 bg-white outline-none transition";
const inputNormal = `${inputBase} border-gray-200 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400`;
const inputError = `${inputBase} border-red-400 focus:ring-2 focus:ring-red-300 bg-red-50`;
const labelCls = "block text-xs font-semibold text-gray-500 mb-1.5";
const errMsg = "flex items-center gap-1 text-xs text-red-500 mt-1";

// ── Field wrapper ────────────────────────────────────────────────────────────
const Field = memo(function Field({
  label,
  error,
  hint,
  required = false,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelCls}>
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && (
        <p className={errMsg}>
          <AlertTriangle size={11} className="inline mr-1 flex-shrink-0" />
          {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-[11px] text-gray-400 mt-1">{hint}</p>
      )}
    </div>
  );
});

// ── Step bar — clickable circles for completed steps ─────────────────────────
function StepBar({
  current,
  onJump,
}: {
  current: number;
  onJump: (step: number) => void;
}) {
  return (
    <div className="mb-6 select-none">
      <div className="flex items-center mb-2.5">
        {STEPS.map((s, i) => {
          const num = i + 1;
          const done = num < current;
          const active = num === current;
          const future = num > current;
          return (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                onClick={() => done && onJump(num)}
                disabled={future || active}
                title={done ? `Go back to ${s}` : s}
                className={`w-8 h-8 rounded-full flex items-center justify-center
                  text-xs font-black flex-shrink-0
                  transition-all duration-200
                  ${
                    done
                      ? "bg-yellow-400 text-black cursor-pointer hover:bg-yellow-300 hover:scale-110 active:scale-95 shadow-sm"
                      : active
                        ? "bg-gray-900 text-white ring-4 ring-gray-900/10 cursor-default"
                        : "bg-gray-100 text-gray-400 cursor-default"
                  }`}
              >
                {done ? "✓" : num}
              </button>
              {i < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-1.5 rounded-full
                  transition-all duration-300
                  ${done ? "bg-yellow-400" : "bg-gray-100"}`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex">
        {STEPS.map((s, i) => (
          <p
            key={s}
            className={`text-[10px] font-semibold flex-1 text-center
            leading-tight transition-colors
            ${
              i + 1 === current
                ? "text-gray-800"
                : i + 1 < current
                  ? "text-yellow-600"
                  : "text-gray-300"
            }`}
          >
            {s}
          </p>
        ))}
      </div>
    </div>
  );
}

// ── Image slot ───────────────────────────────────────────────────────────────
function ImageSlot({
  file,
  previewUrl,
  index,
  onChange,
  onRemove,
}: {
  file: File | null;
  previewUrl: string | null;
  index: number;
  onChange: (i: number, f: File) => void;
  onRemove: (i: number) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [objUrl, setObjUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setObjUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setObjUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = objUrl ?? previewUrl;
  return (
    <div
      onClick={() => ref.current?.click()}
      className={`relative aspect-square rounded-xl overflow-hidden border-2 border-dashed
        bg-gray-50 cursor-pointer transition-all duration-200
        ${src ? "border-yellow-400" : "border-gray-200 hover:border-yellow-300 hover:bg-yellow-50"}`}
    >
      {src ? (
        <>
          <Image
            src={src}
            alt={`photo ${index + 1}`}
            fill
            className="object-cover"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
            className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full
              flex items-center justify-center hover:bg-red-500 transition"
          >
            <X size={10} />
          </button>
          {index === 0 && (
            <span
              className="absolute bottom-1 left-1 text-[10px] bg-yellow-400
              text-black font-bold px-1.5 py-0.5 rounded-full"
            >
              Cover
            </span>
          )}
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1">
          <Camera size={22} className="text-gray-300" />
          <span className="text-[10px] text-gray-400 text-center leading-tight px-1">
            {index === 0 ? "Cover photo" : `Photo ${index + 1}`}
          </span>
        </div>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) onChange(index, e.target.files[0]);
        }}
      />
    </div>
  );
}

// ── Progress bar ─────────────────────────────────────────────────────────────
function UploadProgress({
  progress,
  label,
}: {
  progress: number;
  label: string;
}) {
  if (progress === 0) return null;
  return (
    <div className="mt-4">
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-yellow-400 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

// ── Success screen ────────────────────────────────────────────────────────────
function SuccessScreen({
  adId,
  onPostAnother,
}: {
  adId: string;
  onPostAnother: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto px-4 py-10 text-center">
      <div
        className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center
        mx-auto mb-5 shadow-md shadow-green-100"
      >
        <CheckCircle2 size={36} className="text-green-600" />
      </div>
      <h2 className="text-2xl font-black text-gray-900 mb-2">Ad posted!</h2>
      <p className="text-sm text-gray-500 mb-8 leading-relaxed">
        Your ad is now live and visible to buyers in your area.
      </p>
      <div className="flex flex-col gap-3 max-w-xs mx-auto">
        {adId !== "pending" && (
          <Link
            href={`/ads/${adId}`}
            className="w-full py-3 bg-yellow-400 text-black font-black rounded-2xl
              text-sm hover:bg-yellow-300 transition active:scale-[0.99]"
          >
            View my ad →
          </Link>
        )}
        <Link
          href="/ads/my"
          className="w-full py-3 bg-white border border-gray-200 text-gray-700
            font-semibold rounded-2xl text-sm hover:bg-gray-50 transition"
        >
          My ads dashboard
        </Link>
        <button
          onClick={onPostAnother}
          className="text-sm text-gray-400 hover:text-gray-600 transition mt-1"
        >
          + Post another ad
        </button>
      </div>
    </div>
  );
}

// ── Card wrapper ──────────────────────────────────────────────────────────────
function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-5">
      {children}
    </div>
  );
}

// ── AdForm props ──────────────────────────────────────────────────────────────
interface AdFormProps {
  initialValues?: Partial<AdFormData>;
  existingImages?: AdImage[];
  onSubmit: (
    images: AdImage[],
    data: AdFormData,
  ) => Promise<{ adId?: string } | void>;
  onExit?: () => void; // called when user exits from step 1 or clicks × header
  submitLabel?: string;
  loading?: boolean;
  mode?: "create" | "edit";
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AdForm({
  initialValues,
  existingImages = [],
  onSubmit,
  onExit,
  submitLabel = "Post ad",
  loading = false,
  mode = "create",
}: AdFormProps) {
  const user = useAppSelector((s) => s.auth.user);
  const router = useRouter();

  // ── Always read country from useViewCountry — never from user.currency ──
  // This is the fix: user.currency may be stale in the DB ("GHS" for a Nigerian).
  // useViewCountry resolves: manual pick → login country → IP detection → Ghana.
  const { country, currency, sym, isNigeria } = useViewCountry();
  const cfg = COUNTRY_CONFIG[country]; // all country-specific strings in one place

  // When country changes mid-session (e.g. Nigerian switches to Ghana),
  // sync the form's currency field so the DB gets the right value.
  const [form, setForm] = useState<AdFormData>(() => ({
    ...EMPTY_AD_FORM,
    currency: cfg.currency,
    country,
    name: user?.username ?? "",
    phone: user?.phone ?? "",
    ...initialValues,
  }));

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Can this account post in the chosen category? ──────────────────────
  // Asked as soon as a category is picked, so nobody fills in a whole form
  // and then hits "subscription required" at the end. Marketplace needs an
  // active plan; shop/food need shop setup; SmileStays needs neither.
  const originalCategory = useRef(initialValues?.category ?? "");
  const [gate, setGate] = useState<
    | null
    | { checking: true }
    | { checking: false; allowed: boolean; code?: string; message?: string; summary?: string }
  >(null);
  useEffect(() => {
    const cat = form.category;
    if (!cat || (mode === "edit" && cat === originalCategory.current)) {
      setGate(null);
      return;
    }
    let live = true;
    setGate({ checking: true });
    axiosInstance
      .get("/ads/posting-check", { params: { category: cat } })
      .then(({ data }) => live && setGate({ checking: false, ...data }))
      .catch(() => live && setGate(null)); // the server still checks on submit
    return () => {
      live = false;
    };
  }, [form.category, mode]);

  const goFixGate = () => {
    if (!gate || gate.checking || gate.allowed) return;
    try {
      // Come back to this form, same category, after subscribing / setup
      sessionStorage.setItem("smilebaba_return_url", `/sell?category=${encodeURIComponent(form.category)}`);
    } catch {}
    router.push(gate.code === "ONBOARDING_REQUIRED" ? "/onboarding" : "/subscription");
  };
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [successAdId, setSuccessAdId] = useState<string | null>(null);
  const submitRef = useRef(false);
  const errorsRef = useRef<Record<string, string>>({});
  const isDirtyRef = useRef(false); // true once user touches any field

  // ── Unsaved-changes guard ───────────────────────────────────────────────
  // Warn when user tries to close tab or navigate away mid-form.
  // Uses beforeunload (browser native dialog) — only fires when form is dirty.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current && !submitRef.current) {
        e.preventDefault();
        e.returnValue = ""; // Chrome requires returnValue to be set
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  // Sync currency + country + reset region whenever the country switcher changes.
  // e.g. a Nigerian switches to Ghana — currency becomes GHS, region list changes.
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      currency: cfg.currency,
      country,
      // Reset region only if it's not valid for the new country
      region: (cfg.regions as readonly string[]).includes(prev.region)
        ? prev.region
        : "",
    }));
  }, [country, cfg.currency]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Single updater ────────────────────────────────────────────────────────
  const set = <K extends keyof AdFormData>(k: K, v: AdFormData[K]) => {
    isDirtyRef.current = true;
    if (errorsRef.current[k as string]) {
      delete errorsRef.current[k as string];
      setErrors({ ...errorsRef.current });
    }
    setForm((p) => ({ ...p, [k]: v }));
  };

  const setImage = (i: number, file: File) =>
    setForm((p) => {
      const imgs = [...p.images];
      imgs[i] = file;
      return { ...p, images: imgs };
    });

  const removeImage = (i: number) =>
    setForm((p) => {
      const imgs = [...p.images];
      imgs[i] = null;
      return { ...p, images: imgs };
    });

  // Draft persistence (create mode only)
  useEffect(() => {
    if (mode !== "create") return;
    const t = setTimeout(() => {
      const { images: _, ...rest } = form;
      localStorage.setItem("adFormDraft", JSON.stringify(rest));
    }, 800);
    return () => clearTimeout(t);
  }, [form, mode]);

  useEffect(() => {
    if (
      mode !== "create" ||
      (initialValues && Object.keys(initialValues).length)
    )
      return;
    const saved = localStorage.getItem("adFormDraft");
    if (saved) {
      try {
        setForm((p) => ({ ...p, ...JSON.parse(saved), images: p.images }));
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Validation ─────────────────────────────────────────────────────────────
  const validate = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!form.title.trim() || form.title.trim().length < 5)
        e.title = "Title must be at least 5 characters";
      if (!form.category) e.category = "Select a category";
      else if (gate && !gate.checking && !gate.allowed)
        e.category = gate.message ?? "You can't post in this category yet.";
      if (!form.description.trim() || form.description.trim().length < 20)
        e.description = "Description must be at least 20 characters";
      if (form.category === "ecommerce" && !form.subcategory)
        e.subcategory = "Pick what kind of product this is";
      if (form.category === "apartments") {
        const g = Number(form.maxGuests);
        if (!Number.isInteger(g) || g < 1 || g > 500)
          e.maxGuests = "How many guests can stay at once? (1–500)";
      }
    }
    if (s === 2) {
      if (!form.images.some(Boolean) && existingImages.length === 0)
        e.images = "Add at least one photo";
    }
    if (s === 3) {
      const p = Number(form.price);
      if (!form.price || isNaN(p) || p <= 0)
        e.price = "Enter a valid price greater than 0";
    }
    if (s === 4) {
      if (!form.region)
        e.region = `Select your ${cfg.regionLabel.toLowerCase()}`;
      if (!form.name.trim()) e.name = "Your name is required";
      if (!form.phone.trim()) e.phone = "Phone number is required";
      else if (form.phone.replace(/\D/g, "").length < 9)
        e.phone = "Enter a valid phone number";
    }
    errorsRef.current = e;
    setErrors(e);
    if (Object.keys(e).length > 0) {
      toast.error(Object.values(e)[0], {
        toastId: "validation-error",
        autoClose: 3000,
      });
    }
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (validate(step)) setStep((s) => Math.min(s + 1, STEPS.length));
  };
  const back = () => {
    setStep((s) => Math.max(s - 1, 1));
    setErrors({});
    errorsRef.current = {};
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (!validate(4) || submitRef.current || submitting) return;
    submitRef.current = true;
    isDirtyRef.current = false; // no longer dirty — submit in progress
    setSubmitting(true);

    try {
      const newFiles = form.images.filter((f): f is File => f !== null);
      let uploadedImages: AdImage[] = [];

      if (newFiles.length > 0) {
        setProgressLabel("Uploading photos…");
        setProgress(5);
        const results = await uploadManyToCloudinary(newFiles, (pct) =>
          setProgress(5 + Math.round(pct * 0.65)),
        );
        uploadedImages = results.map((r, i) => ({
          url: r.url,
          publicId: r.publicId,
          isCover: i === 0 && existingImages.length === 0,
        }));
      }

      const finalImages: AdImage[] =
        mode === "edit"
          ? [
              ...existingImages.map((img, i) => ({
                ...img,
                isCover: i === 0 && uploadedImages.length === 0,
              })),
              ...uploadedImages.map((img) => ({ ...img, isCover: false })),
            ]
          : uploadedImages.map((img, i) => ({ ...img, isCover: i === 0 }));

      setProgressLabel("Saving your ad…");
      setProgress(75);

      const result = await onSubmit(finalImages, form);

      setProgress(100);
      setProgressLabel("");
      toast.success(mode === "edit" ? "Ad updated!" : "Ad posted!", {
        toastId: "ad-success",
        autoClose: 4000,
      });
      localStorage.removeItem("adFormDraft");

      if (mode === "create") {
        const adId = (result as any)?._id ?? (result as any)?.adId ?? "pending";
        setSuccessAdId(adId);
      }
    } catch (err: any) {
      setProgress(0);
      setProgressLabel("");

      const res = err?.response?.data;

      // createAd returns this when a Basic vendor tries to post a second
      // listing. It's the right moment to offer a plan — they've posted
      // once, seen it work, and want to post again.
      //
      // The draft is already in localStorage, so they come back to a
      // filled form rather than starting over. That's the difference
      // between an upsell and an obstacle.
      if (res?.code === "PLAN_LIMIT_REACHED") {
        toast.info(res.message, { toastId: "plan-limit", autoClose: 6000 });
        router.push(res.upgradeUrl ?? "/subscription");
        return;
      }

      toast.error(
        res?.message ??
          err?.message ??
          "Something went wrong. Please try again.",
        { toastId: "ad-error", autoClose: 5000 },
      );
    } finally {
      setSubmitting(false);
      submitRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, mode, onSubmit, submitting, existingImages]);

  const handlePostAnother = useCallback(() => {
    setSuccessAdId(null);
    setForm({
      ...EMPTY_AD_FORM,
      currency: cfg.currency,
      country,
      name: user?.username ?? "",
      phone: user?.phone ?? "",
    });
    setStep(1);
    setErrors({});
    errorsRef.current = {};
    setProgress(0);
    isDirtyRef.current = false;
    submitRef.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.currency, country]);

  const isSubmitting = submitting || loading;

  // Escape key on step 1 → call onExit (if provided)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && step === 1 && onExit && !isSubmitting) {
        if (isDirtyRef.current) {
          if (!window.confirm("You have unsaved changes. Leave anyway?"))
            return;
        }
        onExit();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, onExit, isSubmitting]);

  

  if (successAdId)
    return (
      <SuccessScreen adId={successAdId} onPostAnother={handlePostAnother} />
    );

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      {/* Country context banner */}
      <div
        className="mb-4 flex items-center gap-2 px-4 py-2.5 bg-gray-50 border
        border-gray-100 rounded-xl text-xs text-gray-500"
      >
        <span className="text-xs font-bold text-gray-600 bg-gray-200 px-1.5 py-0.5 rounded">
          {country === "Nigeria" ? "🇳🇬 NG" : "🇬🇭 GH"}
        </span>
        <span>
          Posting in <strong className="text-gray-800">{country}</strong>
          {" · "}Prices in{" "}
          <strong className="text-gray-800">
            {cfg.currency} ({cfg.sym})
          </strong>
        </span>
        <span className="ml-auto text-gray-400 text-[10px]">
          Wrong? Use the switcher in the nav ↑
        </span>
      </div>

      <StepBar
        current={step}
        onJump={(n) => {
          setStep(n);
          setErrors({});
          errorsRef.current = {};
        }}
      />

      {/* ── Step 1: Basic info — specialty forms for delivery + pharmacy ── */}
      {step === 1 && (
        <Card>
          {/* ── Category change bar — shown when a specialty category is active ── */}
          {(form.category === "delivery" || form.category === "pharmacy") && (
            <div
              className="flex items-center justify-between gap-3
              bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 -mb-1"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-lg flex-shrink-0">
                  {MAIN_CATEGORIES.find((c) => c.id === form.category)?.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-800 leading-tight">
                    {MAIN_CATEGORIES.find((c) => c.id === form.category)?.label}
                  </p>
                  <p className="text-[11px] text-gray-400 leading-tight">
                    Selected category
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  // Clear category + all specialty fields so stale data doesn't submit
                  set("category", "");
                  set("subcategory", "");
                  set("type", "");
                  // Delivery fields
                  set("deliveryServiceType", "");
                  set("deliveryCoverageArea", "");
                  set("deliveryWorkingHours", "");
                  set("deliveryMinOrder", "");
                  set("deliveryHasTracking", false);
                  set("deliveryContactNote", "");
                  // Pharmacy fields
                  set("pharmacyProductType", "");
                  set("pharmacyBrand", "");
                  set("pharmacyDosage", "");
                  set("pharmacyPackSize", "");
                  set("pharmacyExpiryDate", "");
                  set("pharmacyPrescription", false);
                  set("pharmacyNafdacNo", "");
                  set("pharmacyStorageInfo", "");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5
                  text-xs font-semibold text-gray-600 bg-white
                  border border-gray-200 rounded-xl
                  hover:bg-gray-100 hover:border-gray-300
                  active:scale-95 transition-all flex-shrink-0"
              >
                <ChevronLeft size={13} />
                Change
              </button>
            </div>
          )}

          {/* ── DELIVERY: Bolt/Uber-style onboarding ── */}
          {form.category === "delivery" ? (
            <DeliveryOnboarding form={form} set={set} errors={errors} />
          ) : form.category === "pharmacy" ? (
            /* ── PHARMACY: safe product listing form ── */
            <PharmacyOnboarding form={form} set={set} errors={errors} />
          ) : (
            /* ── ALL OTHER CATEGORIES: standard fields ── */
            <>
              <Field
                label="Ad title"
                required
                error={errors.title}
                hint={`${form.title.length}/120 characters`}
              >
                <input
                  value={form.title}
                  maxLength={120}
                  placeholder="e.g. iPhone 15 Pro Max 256GB — Barely used"
                  className={errors.title ? inputError : inputNormal}
                  onChange={(e) => set("title", e.target.value)}
                />
              </Field>

              <Field
                label="What are you listing?"
                required
                error={errors.category}
              >
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {MAIN_CATEGORIES.map((c) => {
                    const on = form.category === c.id;
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => {
                          set("category", c.id);
                          set("subcategory", "");
                          set("type", "");
                          // Clear specialty fields from any previous selection
                          set("deliveryServiceType", "");
                          set("deliveryCoverageArea", "");
                          set("deliveryWorkingHours", "");
                          set("deliveryHasTracking", false);
                          set("pharmacyProductType", "");
                          set("pharmacyBrand", "");
                          set("pharmacyExpiryDate", "");
                          set("pharmacyPrescription", false);
                        }}
                        className={`flex flex-col items-start gap-1 rounded-xl border p-3
            text-left transition
            ${
              on
                ? "border-yellow-400 bg-yellow-400 text-black"
                : "border-gray-200 bg-white text-gray-600 hover:border-yellow-300"
            }`}
                      >
                        <span className="text-base">{c.icon}</span>
                        <span className="text-xs font-semibold leading-tight">
                          {c.label}
                        </span>
                        <span
                          className={`text-[10px] leading-tight
            ${on ? "text-black/60" : "text-gray-400"}`}
                        >
                          {c.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {/* What posting here costs, and the subscribe step if needed */}
                {gate && !gate.checking && gate.allowed && gate.summary && (
                  <p className="mt-2 text-[11.5px] text-gray-500">{gate.summary}</p>
                )}
                {gate && !gate.checking && !gate.allowed && (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <p className="text-[12.5px] font-semibold text-amber-900">{gate.message}</p>
                    <button
                      type="button"
                      onClick={goFixGate}
                      className="mt-2 rounded-lg bg-yellow-400 px-4 py-2 text-xs font-bold text-black"
                    >
                      {gate.code === "ONBOARDING_REQUIRED" ? "Set up my shop" : "Choose a plan"}
                    </button>
                  </div>
                )}
              </Field>

              {/* Subcategory — a grid for e-commerce, a select for everything else.
    E-Commerce has twenty options and they're the whole point of the
    category, so burying them in a dropdown would waste the change. */}
              {form.category === "ecommerce" && (
                <Field
                  label="What kind of product?"
                  required
                  error={errors.subcategory}
                  hint="Helps buyers find it. Pick the closest — you can be specific in the title."
                >
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {getSubcategories("ecommerce").map((s) => {
                      const on = form.subcategory === s.id;
                      return (
                        <button
                          type="button"
                          key={s.id}
                          onClick={() => set("subcategory", s.id)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5
              text-left text-xs font-medium transition
              ${
                on
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-gray-200 bg-white text-gray-600 hover:border-emerald-300"
              }`}
                        >
                          <span className="text-sm">{s.icon}</span>
                          <span className="leading-tight">{s.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </Field>
              )}

              {/* Everything else keeps the existing select */}
              {form.category &&
                form.category !== "ecommerce" &&
                (() => {
                  const subs = getSubcategories(form.category);
                  if (!subs.length) return null;
                  return (
                    <Field label="Type / Sub-category">
                      <select
                        value={form.subcategory}
                        className={inputNormal}
                        onChange={(e) => {
                          set("subcategory", e.target.value);
                          set("type", "");
                        }}
                      >
                        <option value="">Select type (optional)</option>
                        {subs.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.icon} {s.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  );
                })()}

              {/* Max guests — SmileStays only. Guests can't book for more. */}
              {form.category === "apartments" && (
                <Field label="Maximum guests" error={errors.maxGuests}>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={500}
                    value={form.maxGuests ?? ""}
                    placeholder="e.g. 4"
                    className={errors.maxGuests ? inputError : inputNormal}
                    onChange={(e) => set("maxGuests", e.target.value.replace(/\D/g, "").slice(0, 3))}
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    The most people allowed to stay at one time. Guests can&apos;t book for more.
                  </p>
                </Field>
              )}

              {/* Bedrooms — only for property category */}
              {CATEGORY_FIELDS[form.category]?.showBedrooms && (
                <Field label="Bedrooms / Property type">
                  <select
                    value={form.type ?? ""}
                    className={inputNormal}
                    onChange={(e) => set("type", e.target.value)}
                  >
                    <option value="">Select bedrooms / type</option>
                    {BEDROOM_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Field>
              )}

              {/* Condition — only for categories that need it */}
              {CATEGORY_FIELDS[form.category]?.showCondition !== false && (
                <Field
                  label={
                    CATEGORY_FIELDS[form.category]?.conditionLabel ||
                    "Condition"
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    {CONDITIONS.map((c) => (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => set("condition", c.id)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-semibold border
                      flex items-center gap-1.5 transition
                      ${
                        form.condition === c.id
                          ? "bg-yellow-400 border-yellow-400 text-black"
                          : "bg-white border-gray-200 text-gray-600 hover:border-yellow-300"
                      }`}
                      >
                        <span>{c.icon}</span>
                        {c.label}
                      </button>
                    ))}
                  </div>
                </Field>
              )}

              {/* Map pin hint — for location-based categories */}
              {CATEGORY_FIELDS[form.category]?.showMapPin && (
                <div
                  className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100
              rounded-xl text-xs text-blue-700"
                >
                  <MapPin
                    size={14}
                    className="flex-shrink-0 mt-0.5 text-blue-500"
                  />
                  <span>
                    Buyers will see your location on a map. Set your city and
                    address accurately below.
                  </span>
                </div>
              )}

              <Field
                label="Description"
                required
                error={errors.description}
                hint={
                  CATEGORY_FIELDS[form.category]?.descHint ||
                  `${form.description.length}/5000`
                }
              >
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={form.description}
                  placeholder={
                    CATEGORY_FIELDS[form.category]?.descHint ||
                    "Describe your listing in detail…"
                  }
                  className={`${errors.description ? inputError : inputNormal} resize-none`}
                  onChange={(e) => set("description", e.target.value)}
                />
              </Field>

              <Field
                label="Tags"
                hint="Comma-separated — helps buyers find your ad"
              >
                <input
                  value={form.tags}
                  placeholder={
                    isNigeria
                      ? "e.g. iphone, apple, phone, lagos, 256gb"
                      : "e.g. iphone, apple, phone, accra, 256gb"
                  }
                  className={inputNormal}
                  onChange={(e) => set("tags", e.target.value)}
                />
              </Field>
            </>
          )}
        </Card>
      )}

      {/* ── Step 2: Photos ── */}
      {step === 2 && (
        <Card>
          <Field
            label="Photos"
            required
            error={errors.images}
            hint="First photo is the cover shown in search results. Up to 5 photos."
          >
            {mode === "edit" && existingImages.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-2">
                  Current photos ({existingImages.length}) — add new ones below
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {existingImages.map((img, i) => (
                    <div
                      key={img.publicId ?? i}
                      className="relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden
                        border-2 border-yellow-400"
                    >
                      <Image
                        src={img.url}
                        alt={`existing ${i + 1}`}
                        fill
                        className="object-cover"
                      />
                      {img.isCover && (
                        <span
                          className="absolute bottom-0 left-0 right-0 text-[9px] font-bold
                          bg-yellow-400 text-black text-center py-0.5"
                        >
                          Cover
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 mt-1">
              {form.images.map((file, i) => (
                <ImageSlot
                  key={i}
                  file={file}
                  previewUrl={null}
                  index={i}
                  onChange={setImage}
                  onRemove={removeImage}
                />
              ))}
            </div>
            {form.images.filter(Boolean).length > 0 && (
              <p className="text-xs text-green-600 font-medium mt-2">
                ✓ {form.images.filter(Boolean).length} photo
                {form.images.filter(Boolean).length !== 1 ? "s" : ""} ready to
                upload
              </p>
            )}
          </Field>

          <Field
            label="Video URL"
            hint="Optional — YouTube, TikTok, or any public video link"
          >
            <input
              value={form.videoUrl}
              placeholder="https://youtube.com/..."
              className={inputNormal}
              onChange={(e) => set("videoUrl", e.target.value)}
            />
          </Field>
        </Card>
      )}

      {/* ── Step 3: Pricing & Delivery ── */}
      {step === 3 && (
        <Card>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Price (${cfg.sym})`} required error={errors.price}>
              <div className="relative">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400
                  text-sm font-semibold pointer-events-none"
                >
                  {cfg.sym}
                </span>
                <input
                  type="number"
                  min="0"
                  inputMode="decimal"
                  value={form.price}
                  placeholder="0.00"
                  className={`${errors.price ? inputError : inputNormal} pl-7`}
                  onChange={(e) => set("price", e.target.value)}
                />
              </div>
            </Field>

            <Field label="Negotiable?">
              <select
                value={form.negotiable}
                className={inputNormal}
                onChange={(e) =>
                  set("negotiable", e.target.value as Negotiable)
                }
              >
                <option value="">Not specified</option>
                <option value="yes">Yes — open to offers</option>
                <option value="no">No — fixed price</option>
              </select>
            </Field>
          </div>

          <label
            className="flex items-center gap-3 cursor-pointer p-3 rounded-xl
            border border-gray-100 hover:border-yellow-300 hover:bg-yellow-50 transition"
          >
            <input
              type="checkbox"
              checked={form.delivery}
              onChange={(e) => set("delivery", e.target.checked)}
              className="w-4 h-4 rounded accent-yellow-400"
            />
            <div>
              <p className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                <Truck size={15} className="text-blue-500" /> Offer delivery
              </p>
              <p className="text-xs text-gray-400">
                Let buyers know you can deliver
              </p>
            </div>
          </label>

          {form.delivery && (
            <>
              <Field label="Delivery option">
                <select
                  value={form.deliveryOption}
                  className={inputNormal}
                  onChange={(e) =>
                    set("deliveryOption", e.target.value as DeliveryOption)
                  }
                >
                  <option value="both">Both delivery &amp; pickup</option>
                  <option value="delivery_only">Delivery only</option>
                  <option value="pickup_only">Pickup only</option>
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label={`Delivery fee (${cfg.sym})`}
                  hint="Enter 0 for free"
                >
                  <div className="relative">
                    <span
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400
                      text-sm font-semibold pointer-events-none"
                    >
                      {cfg.sym}
                    </span>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={form.deliveryFee}
                      placeholder="0"
                      className={`${inputNormal} pl-7`}
                      onChange={(e) => set("deliveryFee", e.target.value)}
                    />
                  </div>
                </Field>
                <Field label="Delivery note">
                  <input
                    value={form.deliveryNote}
                    placeholder={cfg.deliveryNotePlaceholder}
                    className={inputNormal}
                    onChange={(e) => set("deliveryNote", e.target.value)}
                  />
                </Field>
              </div>
            </>
          )}
        </Card>
      )}

      {/* ── Step 4: Location & Contact ── */}
      {step === 4 && (
        <Card>
          <div className="grid grid-cols-2 gap-3">
            {/* Region/State — fully dynamic label and options */}
            <Field label={cfg.regionLabel} required error={errors.region}>
              <select
                value={form.region}
                className={errors.region ? inputError : inputNormal}
                onChange={(e) => set("region", e.target.value)}
              >
                <option value="">{cfg.regionPlaceholder}</option>
                {cfg.regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="City / Area">
              <input
                value={form.city}
                placeholder={cfg.cityPlaceholder}
                className={inputNormal}
                onChange={(e) => set("city", e.target.value)}
              />
            </Field>
          </div>

          <Field
            label="Street address"
            hint="Optional — helps buyers find pickup point"
          >
            <input
              value={form.address}
              placeholder={cfg.addressPlaceholder}
              className={inputNormal}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>

          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
              Contact details
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Your name" required error={errors.name}>
                <input
                  value={form.name}
                  placeholder="Full name"
                  className={errors.name ? inputError : inputNormal}
                  onChange={(e) => set("name", e.target.value)}
                  autoComplete="name"
                />
              </Field>
              <Field label="Phone number" required error={errors.phone}>
                <input
                  value={form.phone}
                  type="tel"
                  inputMode="tel"
                  placeholder={cfg.phonePlaceholder}
                  className={errors.phone ? inputError : inputNormal}
                  onChange={(e) => set("phone", e.target.value)}
                  autoComplete="tel"
                />
              </Field>
            </div>

            <Field
              label="WhatsApp number"
              hint="Leave blank if same as phone number"
            >
              <input
                value={form.whatsapp}
                type="tel"
                inputMode="tel"
                placeholder={cfg.whatsappPlaceholder}
                className={inputNormal}
                onChange={(e) => set("whatsapp", e.target.value)}
              />
            </Field>

            <label
              className="flex items-center gap-3 cursor-pointer mt-3 p-3 rounded-xl
              border border-gray-100 hover:border-yellow-300 hover:bg-yellow-50 transition"
            >
              <input
                type="checkbox"
                checked={form.showPhone}
                onChange={(e) => set("showPhone", e.target.checked)}
                className="w-4 h-4 rounded accent-yellow-400"
              />
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Show phone on listing
                </p>
                <p className="text-xs text-gray-400">
                  Buyers will be able to see and call you
                </p>
              </div>
            </label>
          </div>
        </Card>
      )}

      <UploadProgress progress={progress} label={progressLabel} />

      {/* ── Navigation ── */}
      <div className="mt-6 space-y-3">
        {/* Primary row: Back + Next/Submit */}
        <div className="flex gap-2.5">
          {/* Step 1: exit button (goes back to previous page) */}
          {step === 1 && onExit && !isSubmitting && (
            <button
              type="button"
              onClick={() => {
                if (isDirtyRef.current) {
                  if (
                    !window.confirm("You have unsaved changes. Leave anyway?")
                  )
                    return;
                }
                onExit();
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-3
                bg-white border border-gray-200 text-gray-600 font-semibold
                rounded-2xl text-sm hover:bg-gray-50 active:scale-95
                transition-all flex-shrink-0"
              aria-label="Exit form"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Exit</span>
            </button>
          )}

          {/* Steps 2+: back to previous step */}
          {step > 1 && !isSubmitting && (
            <button
              type="button"
              onClick={back}
              className="flex items-center justify-center gap-1.5 px-4 py-3
                bg-white border border-gray-200 text-gray-700 font-semibold
                rounded-2xl text-sm hover:bg-gray-50 active:scale-95
                transition-all flex-shrink-0"
              aria-label="Previous step"
            >
              <ChevronLeft size={16} />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}

          {/* Next step / Submit */}
          {step < STEPS.length ? (
            <button
              type="button"
              onClick={next}
              className="flex-1 flex items-center justify-center gap-2 py-3
                bg-gray-900 text-white font-black rounded-2xl text-sm
                hover:bg-gray-800 active:scale-[0.99] transition-all"
            >
              Continue
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-2 py-3
                bg-yellow-400 text-black font-black rounded-2xl text-sm
                hover:bg-yellow-300 active:scale-[0.99] transition-all
                disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <span
                    className="w-4 h-4 border-2 border-black/30 border-t-black
                      rounded-full animate-spin"
                  />
                  {progressLabel || (mode === "edit" ? "Saving…" : "Posting…")}
                </>
              ) : (
                submitLabel
              )}
            </button>
          )}
        </div>

        {/* Step indicator text — mobile-friendly progress hint */}
        <p className="text-center text-[11px] text-gray-400 font-medium">
          Step {step} of {STEPS.length} · {STEPS[step - 1]}
        </p>
      </div>
    </div>
  );
}
