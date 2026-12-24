import { useState } from "react";
import { ArrowRight, BookOpen, X } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";
import { blogPosts, type BlogPost } from "../../data/menuItems";

export default function BlogPage() {
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  return (
    <PublicLayout>
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
            The BODRON Journal
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-[#F5EFEA] sm:text-5xl">
            Roast Notes, Origin Dispatches &amp; Café Culture
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#B5A496]">
            Field notes from our roasting room, green-coffee harvest logs, and
            thoughts on designing spaces for slow mornings.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 md:grid-cols-3">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#33251E] bg-[#1D1511]"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DDA05E]">
                  <span>{post.category}</span>
                  <span className="text-[#8C7A6B]">{post.readTime}</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold leading-snug text-[#F5EFEA]">
                  {post.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#B5A496]">
                  {post.excerpt}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-[#33251E] pt-4">
                  <span className="text-xs text-[#8C7A6B]">{post.date}</span>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DDA05E] hover:text-[#F5EFEA]"
                  >
                    Read Story
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePost.title}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#33251E] bg-[#140E0B] p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#DDA05E]">
                <BookOpen className="h-4 w-4" />
                {activePost.category}
              </span>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close article"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#33251E] text-[#B5A496] hover:text-[#F5EFEA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2 className="mt-4 font-display text-3xl font-semibold text-[#F5EFEA]">
              {activePost.title}
            </h2>
            <p className="mt-2 text-xs text-[#8C7A6B]">
              By {activePost.author} · {activePost.date} · {activePost.readTime}
            </p>
            <img
              src={activePost.image}
              alt={activePost.title}
              className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover"
            />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#B5A496]">
              {activePost.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
