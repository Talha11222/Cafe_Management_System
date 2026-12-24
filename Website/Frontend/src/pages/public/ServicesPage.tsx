import { useState, type FormEvent } from "react";
import { Calendar, CheckCircle2, Coffee, Sparkles, Users } from "lucide-react";

import PublicLayout from "../../components/public/PublicLayout";

const offerings = [
  {
    icon: Coffee,
    title: "Mobile Espresso Bar",
    description:
      "Full La Marzocco bar, two senior baristas, and custom-branded cups for corporate summits, weddings, and gallery openings.",
    meta: "30 – 400 Guests",
  },
  {
    icon: Users,
    title: "Table & Lounge Reservations",
    description:
      "Reserve quiet walnut booths for client meetings, creative sprints, or weekend brunch gatherings with pre-ordered pastry platters.",
    meta: "2 – 16 Guests",
  },
  {
    icon: Sparkles,
    title: "Private Cupping & Workshops",
    description:
      "Guided sensory tastings and latte art sessions led by our Head Roaster after hours.",
    meta: "Up to 14 Guests",
  },
];

export default function ServicesPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState("Table Reservation");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState("4");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#33251E] bg-[#140E0B]/60 py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#DDA05E]">
            Hospitality Beyond the Counter
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-[#F5EFEA] sm:text-5xl">
            Catering, Private Events &amp; Table Bookings
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#B5A496]">
            Bring BODRON&apos;s specialty espresso bar to your next gathering or
            reserve a table in our Clifton roastery lounge.
          </p>
        </div>
      </section>

      <section className="border-b border-[#33251E] py-16">
        <div className="mx-auto grid max-w-7xl gap-7 px-5 sm:px-8 md:grid-cols-3">
          {offerings.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-3xl border border-[#33251E] bg-[#1D1511] p-7"
              >
                <div>
                  <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#33251E] bg-[#140E0B] text-[#DDA05E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-semibold text-[#F5EFEA]">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#B5A496]">
                    {item.description}
                  </p>
                </div>
                <p className="mt-6 border-t border-[#33251E] pt-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#DDA05E]">
                  {item.meta}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="rounded-[2rem] border border-[#33251E] bg-[#1D1511] p-8 sm:p-10">
            <div className="flex items-center gap-3 text-[#DDA05E]">
              <Calendar className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                Instant Request
              </span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#F5EFEA]">
              Reserve a Table or Request Catering
            </h2>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-[#C98A4B]/40 bg-[#140E0B] p-6">
                <div className="flex items-center gap-3 text-[#DDA05E]">
                  <CheckCircle2 className="h-6 w-6" />
                  <h3 className="font-display text-xl text-[#F5EFEA]">
                    Request Received
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#B5A496]">
                  Thank you, {name || "guest"}. Our hospitality coordinator will
                  confirm your {serviceType.toLowerCase()} for {guests} guests
                  shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-full border border-[#33251E] px-5 py-2 text-xs font-medium text-[#F5EFEA] hover:border-[#C98A4B]"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amina Tariq"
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
                    placeholder="amina@studio.com"
                    className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-4 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                    Service Type
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-4 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                  >
                    <option>Table Reservation</option>
                    <option>Mobile Espresso Bar Catering</option>
                    <option>Private Cupping Workshop</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#B5A496]">
                      Guests
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={400}
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="tabular-nums w-full rounded-xl border border-[#33251E] bg-[#140E0B] px-3 py-3 text-sm text-[#F5EFEA] focus:border-[#C98A4B] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full rounded-full bg-gradient-to-r from-[#C98A4B] to-[#DDA05E] py-3.5 text-sm font-semibold text-[#0D0907] shadow-[0_8px_24px_rgba(201,138,75,0.28)]"
                  >
                    Confirm Reservation Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
