import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Coffee,
  LockKeyhole,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Menu", to: "/menu" },
  { label: "About Us", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Reviews", to: "/reviews" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

interface NavbarProps {
  onOpenSearch: () => void;
}

export default function Navbar({ onOpenSearch }: NavbarProps) {
  const location = useLocation();
  const { cartCount, openCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const portalHref =
    isAuthenticated && user
      ? user.role === "Administrator"
        ? "/admin/dashboard"
        : "/staff/dashboard"
      : "/login";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#33251E] bg-[#0D0907]/90 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          : "border-b border-transparent bg-gradient-to-b from-[#0D0907]/90 via-[#0D0907]/55 to-transparent"
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        {/* BODRON Brand Mark */}
        <Link
          to="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
          aria-label="BODRON Home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#C98A4B]/50 bg-[#1D1511] text-[#DDA05E] transition-colors group-hover:border-[#DDA05E] group-hover:bg-[#C98A4B]/15">
            <Coffee className="h-5 w-5" strokeWidth={1.6} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-[0.18em] text-[#F5EFEA]">
              BODR<span className="text-[#DDA05E]">ON</span>
            </span>
            <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.28em] text-[#B5A496]">
              Specialty Roastery
            </span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const isActive =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-[#F5EFEA]"
                    : "text-[#B5A496] hover:text-[#F5EFEA]"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="bodron-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E]"
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions: Search, Cart, Order Now, Staff / Admin Portal */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search menu"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#33251E] bg-[#140E0B] text-[#B5A496] transition-colors hover:border-[#C98A4B]/60 hover:text-[#F5EFEA]"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open order bag (${cartCount} items)`}
            className="relative grid h-10 w-10 place-items-center rounded-full border border-[#33251E] bg-[#140E0B] text-[#B5A496] transition-colors hover:border-[#C98A4B]/60 hover:text-[#F5EFEA]"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DDA05E] px-1 text-[11px] font-bold text-[#0D0907]">
                {cartCount}
              </span>
            )}
          </button>

          <Link
            to="/menu"
            className="hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-5 py-2.5 text-sm font-semibold text-[#0D0907] shadow-[0_8px_24px_rgba(201,138,75,0.28)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Order Now
          </Link>

          <Link
            to={portalHref}
            className="hidden items-center gap-1.5 rounded-full border border-[#33251E] bg-[#140E0B]/80 px-3.5 py-2 text-xs font-medium text-[#B5A496] transition-colors hover:border-[#C98A4B]/50 hover:text-[#F5EFEA] md:inline-flex"
            title="Staff & Admin Operations Portal"
          >
            <LockKeyhole className="h-3.5 w-3.5 text-[#C98A4B]" />
            <span>{isAuthenticated ? "Portal" : "Staff / Admin Portal"}</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#33251E] bg-[#140E0B] text-[#F5EFEA] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-[#33251E] bg-[#140E0B]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-5">
              {navLinks.map((item) => {
                const isActive =
                  item.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive
                        ? "bg-[#1D1511] text-[#DDA05E]"
                        : "text-[#B5A496] hover:bg-[#1D1511]/60 hover:text-[#F5EFEA]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="mt-3 flex flex-col gap-2.5 border-t border-[#33251E] pt-4">
                <Link
                  to="/menu"
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-5 py-3 text-sm font-semibold text-[#0D0907]"
                >
                  Order Now
                </Link>
                <Link
                  to={portalHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#33251E] bg-[#1D1511] px-5 py-2.5 text-xs font-medium text-[#B5A496]"
                >
                  <LockKeyhole className="h-3.5 w-3.5 text-[#C98A4B]" />
                  <span>{isAuthenticated ? "Open Portal" : "Staff / Admin Portal"}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
