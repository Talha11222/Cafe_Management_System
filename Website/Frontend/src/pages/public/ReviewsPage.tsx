import { Star } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";
import { customerReviews } from "../../data/menuItems";

export default function ReviewsPage() {
  return (
    <PublicLayout>
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
              Verified Guest Stories
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-[#F5EFEA] sm:text-5xl">
              What Our Customers Say
            </h1>
            <p className="mt-3 max-w-xl text-base text-[#B5A496]">
              Reflections from daily regulars, designers, and specialty coffee
              enthusiasts who make BODRON part of their routine.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-3xl border border-[#33251E] bg-[#1D1511] px-6 py-4">
            <span className="tabular-nums font-display text-4xl font-semibold text-[#DDA05E]">
              4.9
            </span>
            <div>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-[#DDA05E] text-[#DDA05E]"
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-[#B5A496]">
                Based on 2,400+ guest reviews
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-2">
          {customerReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-3xl border border-[#33251E] bg-[#1D1511] p-8"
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
                  <span className="rounded-full border border-[#33251E] bg-[#140E0B] px-3 py-1 text-[11px] text-[#DDA05E]">
                    {review.drink}
                  </span>
                </div>

                <p className="mt-6 font-display text-xl leading-relaxed text-[#F5EFEA]">
                  “{review.quote}”
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#33251E] pt-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#C98A4B] to-[#DDA05E] text-xs font-bold text-[#0D0907]">
                    {review.avatarInitials}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-[#F5EFEA]">
                      {review.name}
                    </h2>
                    <p className="text-xs text-[#B5A496]">{review.role}</p>
                  </div>
                </div>
                <span className="text-xs text-[#8C7A6B]">{review.date}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
