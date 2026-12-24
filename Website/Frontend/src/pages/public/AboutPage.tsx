import { Link } from "react-router-dom";
import { ArrowRight, Flame, Globe2, Sparkles } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";

const team = [
  {
    name: "Tariq Mahmood",
    role: "Head Roaster & Q-Grader",
    bio: "12 years calibrating cast-iron drum curves for washed Ethiopian and honey-processed Colombian lots.",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85",
  },
  {
    name: "Nadia Qureshi",
    role: "Founder & Creative Director",
    bio: "Designed BODRON's dark-walnut sanctuary around unhurried morning rituals and acoustic warmth.",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=85",
  },
  {
    name: "Bilal Raza",
    role: "Lead Barista Trainer",
    bio: "National AeroPress finalist overseeing extraction precision, latte art, and seasonal signature recipes.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=85",
  },
];

const gallery = [
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",
];

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
            Our Story &amp; Philosophy
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-tight text-[#F5EFEA] sm:text-5xl">
            Every Great Cup Begins Long Before the Grinder.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B5A496]">
            Since 2016, BODRON has existed at the intersection of transparent
            farm sourcing, disciplined small-batch roasting, and architectural
            calm.
          </p>
        </div>
      </section>

      {/* Sourcing & Roasting Philosophy */}
      <section className="border-b border-[#33251E] py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 md:grid-cols-3">
          <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7">
            <Globe2 className="h-6 w-6 text-[#DDA05E]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#F5EFEA]">
              Direct-Trade Origins
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5A496]">
              We buy traceable micro-lots from family-owned estates above 1,800
              meters in Yirgacheffe, Huila, and Antigua, paying well above
              fair-trade baselines.
            </p>
          </div>

          <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7">
            <Flame className="h-6 w-6 text-[#DDA05E]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#F5EFEA]">
              12kg Drum Roasting
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5A496]">
              Smaller batches mean cleaner heat transfer and zero scorched
              edges—preserving natural caramel sweetness and velvety crema.
            </p>
          </div>

          <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7">
            <Sparkles className="h-6 w-6 text-[#DDA05E]" />
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#F5EFEA]">
              Remineralized Water
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5A496]">
              Every espresso shot and pour-over is brewed with balanced
              magnesium-rich water calibrated daily for clarity and sweetness.
            </p>
          </div>
        </div>
      </section>

      {/* Barista Team */}
      <section className="border-b border-[#33251E] bg-[#140E0B]/40 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
            The People Behind the Bar
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA] sm:text-4xl">
            Meet Our Roasters &amp; Baristas
          </h2>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {team.map((member) => (
              <article
                key={member.name}
                className="overflow-hidden rounded-3xl border border-[#33251E] bg-[#1D1511]"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DDA05E]">
                    {member.role}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#F5EFEA]">
                    {member.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B5A496]">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Space Gallery */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
                The Sanctuary
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA]">
                Inside Our Clifton Flagship
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-6 py-3 text-sm font-semibold text-[#0D0907]"
            >
              Explore the Menu
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {gallery.map((src, idx) => (
              <div
                key={src}
                className="overflow-hidden rounded-3xl border border-[#33251E] bg-[#1D1511]"
              >
                <img
                  src={src}
                  alt={`BODRON Café interior view ${idx + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
