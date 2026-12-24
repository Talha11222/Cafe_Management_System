import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";
import { useCart } from "../../context/CartContext";

export default function ContactPage() {
  const { cartCount, cartTotal, openCart } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
            Visit &amp; Connect
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-[#F5EFEA] sm:text-5xl">
            Find Us in Clifton, or Drop a Note
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#B5A496]">
            Whether you&apos;re picking up a morning cortado, inquiring about
            wholesale beans, or planning an event, our team is ready to help.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Info + Pickup Summary */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7">
              <h2 className="font-display text-2xl font-semibold text-[#F5EFEA]">
                Flagship Roastery &amp; Bar
              </h2>
              <div className="mt-5 space-y-4 text-sm text-[#B5A496]">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DDA05E]" />
                  <span>42 Roastery Lane, Clifton Block 4, Karachi</span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#DDA05E]" />
                  <span>
                    Monday – Sunday: 7:30 AM – 11:30 PM
                    <br />
                    Express Pickup Window opens at 7:30 AM
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#DDA05E]" />
                  <span>+92 300 555 0194</span>
                </p>
                <p className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#DDA05E]" />
                  <span>hello@bodroncoffee.com</span>
                </p>
              </div>
            </div>

            {/* Order / Pickup Summary */}
            <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#F5EFEA]">
                  Order &amp; Pickup Summary
                </h3>
                <ShoppingBag className="h-5 w-5 text-[#DDA05E]" />
              </div>

              {cartCount > 0 ? (
                <div className="mt-4">
                  <p className="text-sm text-[#B5A496]">
                    You currently have{" "}
                    <strong className="text-[#F5EFEA]">
                      {cartCount} {cartCount === 1 ? "item" : "items"}
                    </strong>{" "}
                    in your bag totaling{" "}
                    <strong className="tabular-nums text-[#DDA05E]">
                      Rs. {cartTotal.toLocaleString()}
                    </strong>
                    .
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="/checkout"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-5 py-2.5 text-xs font-semibold text-[#0D0907]"
                    >
                      Proceed to Checkout
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={openCart}
                      className="rounded-full border border-[#33251E] px-4 py-2.5 text-xs font-medium text-[#B5A496] hover:text-[#F5EFEA]"
                    >
                      Review Bag
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-sm text-[#B5A496]">
                    Your pickup bag is currently empty. Ready in 8–10 minutes
                    when ordered online.
                  </p>
                  <Link
                    to="/menu"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#DDA05E] hover:text-[#F5EFEA]"
                  >
                    Browse Menu
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#33251E] bg-[#1D1511] p-8 sm:p-10">
              <h2 className="font-display text-3xl font-semibold text-[#F5EFEA]">
                Send Us a Message
              </h2>

              {sent ? (
                <div className="mt-6 rounded-2xl border border-[#C98A4B]/40 bg-[#140E0B] p-6">
                  <div className="flex items-center gap-3 text-[#DDA05E]">
                    <CheckCircle2 className="h-6 w-6" />
                    <h3 className="font-display text-xl text-[#F5EFEA]">
                      Message Sent
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-[#B5A496]">
                    Thanks for reaching out, {name || "friend"}. Our team will
                    reply to {email} within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setMessage("");
                    }}
                    className="mt-5 rounded-full border border-[#33251E] px-5 py-2 text-xs font-medium text-[#F5EFEA]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Daniel Mercer"
                        className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-4 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="daniel@example.com"
                        className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-4 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                      Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your event, wholesale inquiry, or feedback..."
                      className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-4 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] px-7 py-3.5 text-sm font-semibold text-[#0D0907] shadow-[0_8px_24px_rgba(201,138,75,0.28)]"
                  >
                    Send Message
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
