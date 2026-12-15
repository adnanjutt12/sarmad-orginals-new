import { HeartPulse, Shield, Sparkles, Zap } from "lucide-react";

const PROBLEMS = [
  {
    icon: Zap,
    title: "Boost Energy & Stamina",
    body: "Raw Sidr honey and Mamra almonds for clean, lasting energy — without processed sugar crashes.",
  },
  {
    icon: Shield,
    title: "Strengthen Immunity",
    body: "Desi ghee and unheated honey, the way our grandparents used them to stay resilient through every season.",
  },
  {
    icon: Sparkles,
    title: "Enhance Natural Beauty",
    body: "Nutrient-rich dry fruits and rose attar for glow, from the inside out and a signature scent.",
  },
  {
    icon: HeartPulse,
    title: "Support Overall Health",
    body: "One trusted brand for pantry staples that are pure, natural, and made for Pakistani homes.",
  },
];

const REVIEWS = [
  {
    name: "Ayesha K.",
    city: "Lahore",
    quote:
      "The Sidr honey tastes like the real village honey my nani used to keep. COD was easy and the parcel arrived in 3 days.",
  },
  {
    name: "Usman R.",
    city: "Karachi",
    quote:
      "Desi ghee has that grainy texture and aroma. No aftertaste of vanaspati. Will reorder the 1kg tin.",
  },
  {
    name: "Hira S.",
    city: "Islamabad",
    quote:
      "Royal Oud attar is long-lasting and alcohol-free. Gifted it to my brother — he asked where I bought it.",
  },
];

const FAQS = [
  {
    q: "Do you accept Cash on Delivery?",
    a: "Yes. Cash on Delivery is the only payment method. Pay the rider in cash when your parcel arrives anywhere in Pakistan.",
  },
  {
    q: "How long does delivery take?",
    a: "Most orders arrive in 2–4 working days, depending on your city. You will receive an order number (SRM-XXXX) to track status.",
  },
  {
    q: "When is delivery free?",
    a: "Delivery is a flat Rs. 250 nationwide, and free on orders of Rs. 3,500 or more.",
  },
  {
    q: "Are the products 100% natural?",
    a: "Yes. Honey is unheated and unfiltered, ghee is pure milk fat, dry fruits have no added salt or sugar, and attars are alcohol-free.",
  },
];

export function ProblemsSection() {
  return (
    <section id="benefits" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
        Why Sarmad
      </p>
      <h2 className="mt-2 font-display text-3xl text-forest sm:text-4xl">
        Problems & Our Natural Solutions
      </h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {PROBLEMS.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm"
          >
            <item.icon className="h-6 w-6 text-gold" />
            <h3 className="mt-3 font-display text-2xl">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-forest/70">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ReviewsSection() {
  return (
    <section id="reviews" className="bg-cream-dark/60 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Trusted in Pakistani homes
        </p>
        <h2 className="mt-2 font-display text-3xl text-forest sm:text-4xl">
          Customer Reviews
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <blockquote
              key={review.name}
              className="rounded-2xl border border-forest/10 bg-white p-5"
            >
              <p className="text-sm leading-6 text-forest/80">“{review.quote}”</p>
              <footer className="mt-4 text-sm font-semibold">
                {review.name}
                <span className="font-normal text-forest/50"> · {review.city}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h2 className="text-center font-display text-3xl text-forest sm:text-4xl">
        Frequently Asked Questions
      </h2>
      <div className="mt-8 space-y-3">
        {FAQS.map((faq) => (
          <details
            key={faq.q}
            className="group rounded-2xl border border-forest/10 bg-white px-5 py-4"
          >
            <summary className="cursor-pointer list-none font-medium text-forest">
              {faq.q}
            </summary>
            <p className="mt-2 text-sm leading-6 text-forest/70">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
