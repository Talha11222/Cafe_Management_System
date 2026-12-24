import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Coffee,
  Flame,
  HeartHandshake,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";
import HeroCoffeeStage from "../../components/public/HeroCoffeeStage";
import TiltCard from "../../components/public/TiltCard";
import { customerReviews, menuItems } from "../../data/menuItems";
import { useCart } from "../../context/CartContext";

const craftValues = [
  {
    icon: Flame,
    title: "Premium Quality Beans",
    description:
      "Micro-lot Arabica harvested at peak altitude and roasted in 12kg small batches every morning.",
  },
  {
    icon: Coffee,
    title: "Cozy Atmosphere & Comfort",
    description:
      "Smoked walnut tables, 2400K candlelight warmth, and acoustic calm built for unhurried conversation.",
  },
  {
    icon: HeartHandshake,
    title: "Personalized Experience",
    description:
      "Custom extraction profiles, alternative milks, and pour-over pairings tailored to your palate.",
  },
  {
    icon: Award,
    title: "Professional Baristas",
    description:
      "SCA-certified brewers dialing in grind, water chemistry, and temperature to the tenth of a gram.",
  },
];

const milestones = [
  { value: "10+", label: "Years of Roasting" },
  { value: "25+", label: "Origin Varieties" },
  { value: "50K+", label: "Cups Served" },
  { value: "4.9★", label: "Guest Rating" },
];

export default function HomePage() {
  const { addToCart } = useCart();
  const popularDrinks = menuItems.filter((item) => item.popular);

  return (
    <PublicLayout>
      {/* 1. ASYMMETRIC HERO */}
      <section className="relative overflow-hidden border-b border-[#33251E] py-12 sm:py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#33251E] bg-[#140E0B] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DDA05E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DDA05E]" />
              Single-Origin Roastery · Est. 2016
            </div>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#F5EFEA] sm:text-5xl lg:text-6xl">
              Unlock a{" "}
              <span className="italic text-[#DDA05E]">Superior Taste</span> in
              Every Sip!
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#B5A496] sm:text-lg">
              From high-altitude Ethiopian harvests to velvety 9-bar
              extractions, BODRON pairs artisanal roasting with a warm,
              editorial sanctuary for your daily coffee ritual.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-7 py-3.5 text-sm font-semibold text-[#0D0907] shadow-[0_12px_32px_rgba(201,138,75,0.3)] transition-transform hover:-translate-y-0.5"
              >
                Explore Our Coffee
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#33251E] bg-[#140E0B] px-6 py-3.5 text-sm font-medium text-[#F5EFEA] transition-colors hover:border-[#C98A4B]/60 hover:text-[#DDA05E]"
              >
                Discover Our Story
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#33251E] pt-6 text-xs text-[#B5A496]">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-[#DDA05E] text-[#DDA05E]" />
                <span>
                  <strong className="text-[#F5EFEA]">4.9 / 5.0</strong> from
                  2,400+ local guests
                </span>
              </div>
              <span className="hidden h-3 w-px bg-[#33251E] sm:inline-block" />
              <span>Freshly roasted every morning at 6:00 AM</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.15, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <HeroCoffeeStage />
          </motion.div>
        </div>
      </section>

      {/* 2. OUR POPULAR DRINKS */}
      <section className="border-b border-[#33251E] bg-[#140E0B]/50 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
                Curated Pourings
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA] sm:text-4xl">
                Our Popular Drinks
              </h2>
            </div>

            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#DDA05E] transition-colors hover:text-[#F5EFEA]"
            >
              View Full Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {popularDrinks.map((drink, index) => (
              <motion.article
                key={drink.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#33251E] bg-[#1D1511] transition-colors hover:border-[#C98A4B]/50"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={drink.image}
                    alt={drink.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D1511] via-transparent to-transparent" />

                  <span className="absolute left-4 top-4 rounded-full border border-[#33251E] bg-[#0D0907]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DDA05E] backdrop-blur-md">
                    {drink.tag}
                  </span>

                  <span className="tabular-nums absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-[#33251E] bg-[#0D0907]/85 px-2.5 py-1 text-xs font-semibold text-[#F5EFEA] backdrop-blur-md">
                    <Star className="h-3.5 w-3.5 fill-[#DDA05E] text-[#DDA05E]" />
                    {drink.rating.toFixed(1)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C98A4B]">
                    {drink.collectionLabel}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F5EFEA]">
                    {drink.name}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#B5A496]">
                    {drink.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {drink.notes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-[#33251E] bg-[#140E0B] px-2.5 py-1 text-[11px] text-[#B5A496]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#33251E] pt-4">
                    <div>
                      <span className="block text-[10px] uppercase tracking-[0.18em] text-[#8C7A6B]">
                        Starting at
                      </span>
                      <span className="tabular-nums font-display text-xl font-semibold text-[#F5EFEA]">
                        Rs. {drink.price.toLocaleString()}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(drink, true)}
                      aria-label={`Add ${drink.name} to order`}
                      className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] text-[#0D0907] shadow-[0_6px_18px_rgba(201,138,75,0.3)] transition-transform hover:scale-110 active:scale-95"
                    >
                      <Plus className="h-5 w-5" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CRAFT / VALUE STRIP */}
      <section className="border-b border-[#33251E] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
              The BODRON Standard
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA] sm:text-4xl">
              Crafted Around Four Quiet Obsessions
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {craftValues.map((item) => {
              const Icon = item.icon;
              return (
                <TiltCard
                  key={item.title}
                  className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7 transition-colors hover:border-[#C98A4B]/55"
                >
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#33251E] bg-[#140E0B] text-[#DDA05E]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#F5EFEA]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B5A496]">
                    {item.description}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. EDITORIAL ABOUT BODRON */}
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-[2rem] border border-[#33251E] bg-[#1D1511]">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85"
                alt="BODRON barista pouring specialty espresso"
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-4 hidden rounded-2xl border border-[#33251E] bg-[#0D0907]/95 px-5 py-4 shadow-2xl backdrop-blur-md sm:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DDA05E]">
                Daily Micro-Lots
              </p>
              <p className="mt-1 font-display text-lg text-[#F5EFEA]">
                Roasted at 204°C
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
              About BODRON
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#F5EFEA] sm:text-4xl">
              A Decade of Slow Roasting,{" "}
              <span className="italic text-[#DDA05E]">Warm Wood</span>, and
              Honest Hospitality.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#B5A496]">
              Born from a single cast-iron drum roaster in 2016, BODRON was
              built to slow down the morning rush. We partner directly with
              smallholder farms across Ethiopia, Colombia, and Guatemala—then
              dial in every shot to highlight natural caramel, stone fruit, and
              dark cacao sweetness.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {milestones.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#33251E] bg-[#1D1511] p-4"
                >
                  <div className="tabular-nums font-display text-2xl font-semibold text-[#DDA05E] sm:text-3xl">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-xs text-[#B5A496]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#C98A4B]/50 bg-[#1D1511] px-6 py-3 text-sm font-medium text-[#F5EFEA] transition-colors hover:border-[#DDA05E] hover:text-[#DDA05E]"
              >
                Learn More About Us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHAT OUR CUSTOMERS SAY */}
      <section className="border-b border-[#33251E] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
                Guest Voices
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA] sm:text-4xl">
                What Our Customers Say
              </h2>
            </div>

            <Link
              to="/reviews"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#DDA05E] transition-colors hover:text-[#F5EFEA]"
            >
              Read All Reviews
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {customerReviews.slice(0, 3).map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-3xl border border-[#33251E] bg-[#1D1511] p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-[#DDA05E] text-[#DDA05E]"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#8C7A6B]">
                      {review.date}
                    </span>
                  </div>

                  <p className="mt-5 font-display text-lg leading-relaxed text-[#F5EFEA]">
                    “{review.quote}”
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#33251E] pt-5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#C98A4B] to-[#DDA05E] text-xs font-bold text-[#0D0907]">
                    {review.avatarInitials}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#F5EFEA]">
                      {review.name}
                    </h3>
                    <p className="text-xs text-[#B5A496]">
                      {review.role} · {review.drink}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. READY FOR YOUR PERFECT COFFEE? CTA BANNER */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[#33251E] bg-gradient-to-br from-[#1D1511] via-[#140E0B] to-[#0D0907] p-8 sm:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#DDA05E]/15 blur-3xl"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#DDA05E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Freshly Pulled to Order
                </span>
                <h2 className="mt-3 font-display text-3xl font-semibold text-[#F5EFEA] sm:text-4xl lg:text-5xl">
                  Ready for Your Perfect Coffee?
                </h2>
                <p className="mt-3 text-base text-[#B5A496]">
                  Order ahead for express counter pickup, schedule local
                  delivery, or reserve a sunlit walnut table for your team.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-7 py-3.5 text-sm font-semibold text-[#0D0907] shadow-[0_12px_30px_rgba(201,138,75,0.28)] transition-transform hover:-translate-y-0.5"
                >
                  Order Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-[#33251E] bg-[#140E0B] px-6 py-3.5 text-sm font-medium text-[#F5EFEA] transition-colors hover:border-[#C98A4B]/60 hover:text-[#DDA05E]"
                >
                  Book a Table
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
