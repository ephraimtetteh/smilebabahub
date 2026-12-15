"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  ShoppingCart,
  ChevronDown,
  LayoutDashboard,
  Megaphone,
} from "lucide-react";
import Image from "next/image";
import { assets } from "../assets/assets";
import UserMenu from "./UserMenu";
import CountrySwitcher from "./CountrySwitcher";
import { useViewCountry } from "@/src/hooks/useViewCountry";
import { useAppDispatch, useAppSelector } from "../app/redux";
import { logout } from "@/src/lib/features/auth/authActions";
import { useRouter } from "next/navigation";
import { useSubscriptionGuard } from "@/src/hooks/useSubscriptionGuard";
import {
  NAV_CATEGORIES,
  MARKETER_LINK,
  NavCategory,
} from "@/src/config/navCategories";
import ChatNavBadge from "./Chat/ChatNavBadge";
import NotificationBell from "../app/vendor/(components)/Notification";
import InstallAppButton from "@/src/components/InstallAppButton";
import { FaMoneyBill, FaGlobe } from "react-icons/fa";
import PostAdMenu from "@/src/components/PostAdMenu";

// ── Desktop dropdown for one nav category ─────────────────────────────────
function NavDropdown({ cat }: { cat: NavCategory }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!cat.children?.length) {
    return (
      <Link
        href={cat.href}
        className="flex items-center gap-1 hover:text-yellow-400 transition text-sm"
      >
        {cat.label}
        {cat.badge && (
          <span
            className="text-[10px] bg-yellow-400 text-black font-bold
            px-1.5 py-0.5 rounded-full leading-none"
          >
            {cat.badge}
          </span>
        )}
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 text-sm transition
          ${open ? "text-yellow-400" : "hover:text-yellow-400"}`}
      >
        {cat.label}
        {cat.badge && (
          <span
            className="text-[10px] bg-yellow-400 text-black font-bold
            px-1.5 py-0.5 rounded-full leading-none"
          >
            {cat.badge}
          </span>
        )}
        <ChevronDown
          size={13}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute top-full left-0 mt-2 w-52 bg-white rounded-2xl
          shadow-xl border border-gray-100 py-2 z-[200]
          animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <Link
            href={cat.href}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold
              text-gray-800 hover:bg-yellow-50 hover:text-yellow-700 transition"
          >
            <span className="text-gray-500">{cat.icon}</span>
            All {cat.label}
          </Link>
          <div className="border-t border-gray-100 my-1" />
          {cat.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600
                hover:bg-gray-50 hover:text-gray-900 transition"
            >
              <span className="text-gray-400">{child.icon}</span>
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Mobile nav item ────────────────────────────────────────────────────────
function MobileNavItem({
  cat,
  onNavigate,
}: {
  cat: NavCategory;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);

  if (!cat.children?.length) {
    return (
      <Link
        href={cat.href}
        onClick={onNavigate}
        className="flex items-center gap-2 text-lg text-white hover:text-yellow-400 transition"
      >
        <span className="text-white/70">{cat.icon}</span>
        {cat.label}
        {cat.badge && (
          <span
            className="text-[10px] bg-yellow-400 text-black font-bold
            px-1.5 py-0.5 rounded-full"
          >
            {cat.badge}
          </span>
        )}
      </Link>
    );
  }

  return (
    <div className="w-full max-w-xs">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full text-lg text-white
          hover:text-yellow-400 transition"
      >
        <span className="flex items-center gap-2">
          <span className="text-white/70">{cat.icon}</span>
          {cat.label}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-2 pl-4 border-l border-white/10 space-y-2">
          <Link
            href={cat.href}
            onClick={onNavigate}
            className="block text-sm text-white/80 hover:text-yellow-400 transition py-1"
          >
            All {cat.label}
          </Link>
          {cat.children.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              onClick={onNavigate}
              className="flex items-center gap-2 text-sm text-white/70
                hover:text-yellow-400 transition py-1"
            >
              <span className="text-white/50">{child.icon}</span>
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Navbar ────────────────────────────────────────────────────────────
export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const router = useRouter();
  const { guard } = useSubscriptionGuard();

  // ── Auth state ──────────────────────────────────────────────────────────
  const { user, isAdmin } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const signOutMobile = async () => {
    closeMobile();
    try {
      await dispatch(logout());
    } finally {
      router.replace("/");
    }
  };

  // ── Cart — derive total item count from cartItems array ─────────────────
  // state.cart.amount does NOT exist — count is sum of item.amount values
  const cartCount = useAppSelector((state) =>
    (state.cart.cartItems ?? []).reduce(
      (sum: number, item: any) => sum + (item.amount ?? 1),
      0,
    ),
  );

  // ── Country ─────────────────────────────────────────────────────────────
  const { country, currency, sym, isNigeria } = useViewCountry();
  const flag = country === "Nigeria" ? "🇳🇬" : "🇬🇭";
  const countryCode = country === "Nigeria" ? "NG" : "GH";

  // Filter nav categories by currently viewed country
  const visibleCategories = NAV_CATEGORIES.filter(
    (c) => !c.country || c.country === countryCode,
  );

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handlePostAd = () => {
    guard({ type: "post_product" }, () => router.push("/sell"));
  };

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      // /search was a demo page with fake products — /ads is the real search
      router.push(`/ads?search=${encodeURIComponent(searchQuery.trim().slice(0, 80))}`);
      setMenuOpen(false);
    }
  };

  const closeMobile = () => setMenuOpen(false);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300
        ${isScrolled ? "bg-black/75 backdrop-blur-md shadow-lg py-3" : "bg-[#1a1a1a] py-3"}`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6">
          {/* ── Logo ── */}
          <Link
            href="/"
            className="text-xl sm:text-2xl font-bold text-white flex-shrink-0"
          >
            Smile<span className="text-yellow-400">Baba</span>Hub
            <span
              className="ml-2 text-[11px] bg-white/10 border border-white/20
              px-2 py-0.5 rounded-full font-normal align-middle hidden sm:inline-flex
              items-center gap-1"
            >
              {flag} {countryCode}
            </span>
          </Link>

          {/* ── Desktop nav ── */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-7 text-white">
            {visibleCategories.map((cat) => (
              <NavDropdown key={cat.href} cat={cat} />
            ))}

            {/* ── SmileBaba Global (AliExpress) ── */}
            <Link
              href="/ecommerce/global"
              className="flex items-center gap-1.5 text-sm hover:text-yellow-400 transition"
            >
              Global
              <span className="rounded bg-green-500 px-1 text-[9px] font-black leading-4 text-white">NEW</span>
            </Link>

            {/* ── Ads link — always visible ── */}
            <Link
              href="/money/send"
              className="flex items-center gap-1.5 text-sm hover:text-yellow-400
                transition"
            >
              {/* <FaMoneyBill size={14} /> */}
              Send Money
            </Link>
            <Link
              href="/ads"
              className="flex items-center gap-1.5 text-sm hover:text-yellow-400
                transition"
            >
              <Megaphone size={14} />
              All Ads
            </Link>

            {/* ── Admin dashboard — only for admins ── */}
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-sm text-purple-300
                  hover:text-purple-200 transition border border-purple-400/30
                  px-3 py-1 rounded-full hover:bg-purple-400/10"
              >
                <LayoutDashboard size={14} />
                Admin
              </Link>
            )}

            {/* Marketer link */}
            {/* <Link
              href={MARKETER_LINK.href}
              className="flex items-center gap-1.5 text-yellow-400 hover:text-yellow-300
                transition font-medium border border-yellow-400/30 px-3 py-1 rounded-full
                hover:bg-yellow-400/10 text-sm"
            >
              {MARKETER_LINK.icon}
              {MARKETER_LINK.label}
            </Link> */}
          </div>

          {/* ── Right actions ── */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* <button
              onClick={handlePostAd}
              className="hidden md:block bg-yellow-400 text-black px-4 py-2 rounded-full
                text-sm font-semibold hover:bg-yellow-300 transition active:scale-95"
            >
              Post Ad
            </button> */}
            <PostAdMenu variant="desktop" />

            {/* ── Cart with live count ── */}
            <Link href="/cart" className="relative" aria-label="Cart">
              <ShoppingCart
                size={22}
                className="text-white hover:text-yellow-400 cursor-pointer transition"
              />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px]
                  bg-yellow-400 text-black text-[10px] font-black rounded-full
                  flex items-center justify-center px-0.5 leading-none shadow-sm
                  animate-in zoom-in duration-200"
                >
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* Country switcher */}
            <CountrySwitcher />

            {user && <ChatNavBadge />}
            {user && <NotificationBell />}

            <div className="z-50">
              <UserMenu />
            </div>
            {/* <InstallAppButton /> */}

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden text-white p-1"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      <div
        className={`lg:hidden fixed inset-0 bg-[#1a1a1a]/97 backdrop-blur-xl
        text-white z-[90] transition-transform duration-300 overflow-y-auto
        ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div
          className="flex flex-col items-center justify-start min-h-full
          gap-6 pt-20 pb-10 px-6"
        >
          <button
            onClick={closeMobile}
            className="absolute top-4 right-4 text-white p-2"
          >
            <X size={26} />
          </button>

          {/* Mobile search */}
          <div
            className="flex items-center bg-white/10 border border-white/20
            rounded-full px-4 py-2.5 gap-2 w-full max-w-xs"
          >
            <Image
              src={assets.searchIcon}
              alt="search"
              width={16}
              height={16}
            />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="bg-transparent outline-none text-white text-sm flex-1
                placeholder:text-white/40"
            />
          </div>

          {/* ── Account (mobile) ── */}
          <div className="w-full max-w-xs rounded-2xl border border-white/10 bg-white/5 p-4">
            {user ? (
              <>
                <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wider">
                  Signed in as {(user as any).username}
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    { href: "/account", label: "My account" },
                    { href: "/account/orders", label: "Orders" },
                    { href: "/account/bookings", label: "Bookings" },
                    { href: "/chat", label: "Messages" },
                    { href: "/account/settings", label: "Settings" },
                    { href: "/account/security", label: "Security" },
                  ].map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={closeMobile}
                      className="rounded-xl bg-white/5 px-3 py-2.5 text-white hover:bg-white/10 transition"
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
                <button
                  onClick={signOutMobile}
                  className="mt-3 w-full rounded-xl border border-red-400/30 py-2.5 text-sm text-red-300 hover:bg-red-400/10 transition"
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/auth/login" onClick={closeMobile} className="rounded-xl bg-yellow-400 py-2.5 text-center text-sm font-bold text-black">
                  Sign in
                </Link>
                <Link href="/auth/register" onClick={closeMobile} className="rounded-xl border border-white/20 py-2.5 text-center text-sm text-white">
                  Create account
                </Link>
              </div>
            )}
          </div>

          {/* Dynamic nav categories */}
          {visibleCategories.map((cat) => (
            <MobileNavItem key={cat.href} cat={cat} onNavigate={closeMobile} />
          ))}

          {/* Ads */}
          <Link
            href="/ecommerce/global"
            onClick={closeMobile}
            className="flex items-center gap-2 text-lg text-white
              hover:text-yellow-400 transition"
          >
            <FaGlobe size={18} className="text-white/70" />
            SmileBaba Global
            <span className="rounded bg-green-500 px-1.5 text-[10px] font-black leading-5 text-white">NEW</span>
          </Link>

          <Link
            href="/money/send"
            onClick={closeMobile}
            className="flex items-center gap-2 text-lg text-white
              hover:text-yellow-400 transition"
          >
            <FaMoneyBill size={18} className="text-white/70" />
            Send Money
          </Link>

          <Link
            href="/ads"
            onClick={closeMobile}
            className="flex items-center gap-2 text-lg text-white
              hover:text-yellow-400 transition"
          >
            <Megaphone size={18} className="text-white/70" />
            All Ads
          </Link>

          {/* Admin — mobile, only for admins */}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={closeMobile}
              className="flex items-center gap-2 text-lg text-purple-300
                hover:text-purple-200 transition border border-purple-400/30
                px-6 py-2.5 rounded-full hover:bg-purple-400/10"
            >
              <LayoutDashboard size={18} />
              Admin Dashboard
            </Link>
          )}

          {/* Marketer link */}
          <Link
            onClick={closeMobile}
            href={MARKETER_LINK.href}
            className="flex items-center gap-2 text-yellow-400 font-semibold
              border border-yellow-400/30 px-6 py-2.5 rounded-full
              hover:bg-yellow-400/10 transition text-base"
          >
            {MARKETER_LINK.icon} {MARKETER_LINK.label}
          </Link>

          {/* Post Ad */}
          <button
            onClick={() => {
              closeMobile();
              handlePostAd();
            }}
            className="bg-yellow-400 text-black px-8 py-3 rounded-full font-bold
              hover:bg-yellow-300 transition active:scale-95 text-base"
          >
            Post Ad
          </button>

          {/* Cart — mobile quick access */}
          <Link
            href="/cart"
            onClick={closeMobile}
            className="flex items-center gap-2 text-white hover:text-yellow-400 transition"
          >
            <ShoppingCart size={18} className="text-white/70" />
            <span className="text-base">Cart</span>
            {cartCount > 0 && (
              <span
                className="bg-yellow-400 text-black text-[10px] font-black
                px-2 py-0.5 rounded-full"
              >
                {cartCount}
              </span>
            )}
          </Link>

          {/* Country switcher */}
          <div className="pt-2 border-t border-white/10 w-full max-w-xs">
            <p className="text-xs text-white/40 mb-2 font-medium uppercase tracking-wider">
              Your market
            </p>
            <CountrySwitcher />
          </div>
        </div>
      </div>
    </>
  );
}
