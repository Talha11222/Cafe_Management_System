import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Coffee, LockKeyhole, Mail, MapPin, Phone } from "lucide-react";

export default function PublicFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-[#33251E] bg-[#0D0907] text-[#F5EFEA]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-[#C98A4B]/50 bg-[#1D1511] text-[#DDA05E]">
                <Coffee className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-xl font-semibold tracking-[0.18em]">
                  BODR<span className="text-[#DDA05E]">ON</span>
                </span>
                <span className="mt-1 text-[9px] uppercase tracking-[0.28em] text-[#B5A496]">
                  Specialty Roastery
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#B5A496]">
              Small-batch single-origin espresso, warm walnut interiors, and
              unhurried hospitality crafted daily from dawn until late evening.
            </p>

            <div className="mt-6 space-y-2 text-xs text-[#B5A496]">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#C98A4B]" />
                42 Roastery Lane, Clifton Block 4, Karachi
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#C98A4B]" />
                +92 300 555 0194 · Open Daily 7:30 AM – 11:30 PM
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DDA05E]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5A496]">
              <li>
                <Link to="/" className="transition-colors hover:text-[#F5EFEA]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#F5EFEA]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="transition-colors hover:text-[#F5EFEA]">
                  Services &amp; Events
                </Link>
              </li>
              <li>
                <Link to="/reviews" className="transition-colors hover:text-[#F5EFEA]">
                  Reviews
                </Link>
              </li>
              <li>
                <Link to="/blog" className="transition-colors hover:text-[#F5EFEA]">
                  Journal &amp; Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Menu */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DDA05E]">
              Menu
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B5A496]">
              <li>
                <Link to="/menu" className="transition-colors hover:text-[#F5EFEA]">
                  All Offerings
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=Hot%20Coffee" className="transition-colors hover:text-[#F5EFEA]">
                  Hot Espresso
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=Iced%20Coffee" className="transition-colors hover:text-[#F5EFEA]">
                  Iced &amp; Cold Brew
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=Pastries" className="transition-colors hover:text-[#F5EFEA]">
                  Artisan Pastries
                </Link>
              </li>
              <li>
                <Link to="/menu?cat=Specials" className="transition-colors hover:text-[#F5EFEA]">
                  Seasonal Specials
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DDA05E]">
              Support &amp; Roaster&apos;s Dispatch
            </h3>
            <p className="mt-4 text-sm text-[#B5A496]">
              Receive seasonal micro-lot drops, tasting notes, and private
              cupping invitations.
            </p>

            <form onSubmit={handleNewsletter} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for newsletter"
                  className="w-full rounded-full border border-[#33251E] bg-[#140E0B] py-2.5 pl-10 pr-4 text-sm text-[#F5EFEA] placeholder:text-[#8C7A6B] focus:border-[#C98A4B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] text-[#0D0907] transition-transform hover:scale-105"
              >
                {subscribed ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
            {subscribed && (
              <p className="mt-2 text-xs text-[#DDA05E]">
                You&apos;re on the list for our next small-batch release.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-[#B5A496]">
              <Link to="/contact" className="hover:text-[#F5EFEA]">
                Contact &amp; Hours
              </Link>
              <span>·</span>
              <Link to="/checkout" className="hover:text-[#F5EFEA]">
                Order Pickup
              </Link>
              <span>·</span>
              <Link
                to="/login"
                className="inline-flex items-center gap-1 text-[#8C7A6B] hover:text-[#DDA05E]"
              >
                <LockKeyhole className="h-3 w-3" />
                Staff / Admin Portal
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#33251E] pt-8 text-xs text-[#8C7A6B] sm:flex-row">
          <p>© {new Date().getFullYear()} BODRON Specialty Coffee. All rights reserved.</p>
          <p className="tracking-[0.18em] uppercase">
            Roasted in small batches · Poured with care
          </p>
        </div>
      </div>
    </footer>
  );
}
