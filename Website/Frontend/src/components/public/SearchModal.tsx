import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Search, Star, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { menuItems } from "../../data/menuItems";
import { useCart } from "../../context/CartContext";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menuItems.slice(0, 5);
    return menuItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.notes.some((n) => n.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search BODRON Menu"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-[#33251E] bg-[#140E0B] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#33251E] px-5 py-4">
              <Search className="h-5 w-5 text-[#DDA05E]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search espresso, cold brew, pistachio croissant..."
                className="w-full bg-transparent text-base text-[#F5EFEA] placeholder:text-[#8C7A6B] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="grid h-8 w-8 place-items-center rounded-full border border-[#33251E] text-[#B5A496] hover:text-[#F5EFEA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4">
              {results.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#B5A496]">
                  No drinks or pastries matched “{query}”.
                </p>
              ) : (
                <ul className="space-y-2">
                  {results.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-transparent bg-[#1D1511]/70 p-3 transition-colors hover:border-[#33251E] hover:bg-[#1D1511]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate("/menu");
                        }}
                        className="flex flex-1 items-center gap-3.5 text-left"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display text-base font-medium text-[#F5EFEA]">
                              {item.name}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#140E0B] px-2 py-0.5 text-[11px] font-medium text-[#DDA05E]">
                              <Star className="h-3 w-3 fill-[#DDA05E]" />
                              {item.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#B5A496]">
                            {item.category} · {item.notes.join(" · ")}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-3">
                        <span className="tabular-nums text-sm font-semibold text-[#F5EFEA]">
                          Rs. {item.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item, true)}
                          aria-label={`Add ${item.name} to order`}
                          className="grid h-9 w-9 place-items-center rounded-full bg-[#C98A4B] text-[#0D0907] transition-transform hover:scale-105 hover:bg-[#DDA05E]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
