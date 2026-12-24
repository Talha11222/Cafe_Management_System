import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { CheckCircle2, Plus, Search, ShoppingBag, Star } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";
import { menuItems, type MenuCategory } from "../../data/menuItems";
import { useCart } from "../../context/CartContext";

const CATEGORIES: ("All" | MenuCategory)[] = [
  "All",
  "Hot Coffee",
  "Iced Coffee",
  "Pastries",
  "Specials",
];

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get("cat") as "All" | MenuCategory | null;

  const [activeCategory, setActiveCategory] = useState<"All" | MenuCategory>(
    initialCat && CATEGORIES.includes(initialCat) ? initialCat : "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const { addToCart, cartCount, cartTotal, openCart } = useCart();

  const handleCategoryChange = (cat: "All" | MenuCategory) => {
    setActiveCategory(cat);
    if (cat === "All") {
      searchParams.delete("cat");
    } else {
      searchParams.set("cat", cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat =
        activeCategory === "All" || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.notes.some((n) => n.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  return (
    <PublicLayout>
      {/* Header */}
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
                BODRON Roastery Menu
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold text-[#F5EFEA] sm:text-5xl">
                Crafted Espresso &amp; Artisan Bakehouse
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B5A496] sm:text-base">
                Every beverage is pulled to order on custom-mineralized water.
                Add items to your bag for express counter pickup or local
                delivery.
              </p>
            </div>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={openCart}
                className="inline-flex items-center gap-3 self-start rounded-full border border-[#C98A4B]/50 bg-[#1D1511] px-5 py-3 text-sm font-medium text-[#F5EFEA] transition-colors hover:border-[#DDA05E]"
              >
                <ShoppingBag className="h-4 w-4 text-[#DDA05E]" />
                <span className="tabular-nums">
                  {cartCount} {cartCount === 1 ? "item" : "items"} · Rs.{" "}
                  {cartTotal.toLocaleString()}
                </span>
              </button>
            )}
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                    className={`relative rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "text-[#0D0907]"
                        : "border border-[#33251E] bg-[#1D1511] text-[#B5A496] hover:text-[#F5EFEA]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="menu-category-tab"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drinks, notes, pastries..."
                aria-label="Filter menu items"
                className="w-full rounded-full border border-[#33251E] bg-[#1D1511] py-2.5 pl-11 pr-4 text-sm text-[#F5EFEA] placeholder:text-[#8C7A6B] focus:border-[#C98A4B] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] py-16 text-center">
              <h2 className="font-display text-2xl text-[#F5EFEA]">
                No offerings matched your filter
              </h2>
              <p className="mt-2 text-sm text-[#B5A496]">
                Try clearing your search or switching to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleCategoryChange("All");
                }}
                className="mt-6 rounded-full bg-[#C98A4B] px-6 py-2.5 text-sm font-semibold text-[#0D0907]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#33251E] bg-[#1D1511] transition-colors hover:border-[#C98A4B]/55"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1D1511] via-transparent to-transparent" />

                    <span className="absolute left-4 top-4 rounded-full border border-[#33251E] bg-[#0D0907]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DDA05E] backdrop-blur-md">
                      {item.tag}
                    </span>

                    <span className="tabular-nums absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-[#33251E] bg-[#0D0907]/85 px-2.5 py-1 text-xs font-semibold text-[#F5EFEA] backdrop-blur-md">
                      <Star className="h-3.5 w-3.5 fill-[#DDA05E] text-[#DDA05E]" />
                      {item.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#C98A4B]">
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#B5A496]">
                        <CheckCircle2 className="h-3 w-3 text-[#DDA05E]" />
                        {item.available ? "Available Now" : "Sold Out"}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#F5EFEA]">
                      {item.name}
                    </h2>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#B5A496]">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.notes.map((note) => (
                        <span
                          key={note}
                          className="rounded-full border border-[#33251E] bg-[#140E0B] px-2.5 py-1 text-[11px] text-[#B5A496]"
                        >
                          {note}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#33251E] pt-4">
                      <span className="tabular-nums font-display text-xl font-semibold text-[#F5EFEA]">
                        Rs. {item.price.toLocaleString()}
                      </span>

                      <button
                        type="button"
                        disabled={!item.available}
                        onClick={() => addToCart(item, true)}
                        aria-label={`Add ${item.name} to order`}
                        className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] text-[#0D0907] shadow-[0_6px_18px_rgba(201,138,75,0.3)] transition-transform hover:scale-110 active:scale-95 disabled:opacity-40"
                      >
                        <Plus className="h-5 w-5" strokeWidth={2.2} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
