import Link from "next/link";
import MotionReveal from "@/components/utils/MotionReveal";
import {
  ArrowRight,
  CalendarCheck2,
  ChefHat,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";


const CORE_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Catering Partners",
    description:
      "Every catering business profile and package goes through admin review before appearing in public listings.",
  },
  {
    icon: UtensilsCrossed,
    title: "Fixed Per-Person Pricing",
    description:
      "See exact menu items, minimum and maximum guest limits, and per-person BDT rates upfront before sending a request.",
  },
  {
    icon: CalendarCheck2,
    title: "Stage-by-Stage Tracking",
    description:
      "Follow every accepted booking clearly from Confirmed to Preparation, In Progress, and Completed.",
  },
  {
    icon: CreditCard,
    title: "Pay After Event Completion",
    description:
      "Full online Stripe checkout unlocks only after your catering event is marked Completed by the manager.",
  },
];

const CUSTOMER_STEPS = [
  {
    step: "01",
    title: "Explore packages",
    description: "Compare menus, prices and minimum guests.",
  },
  {
    step: "02",
    title: "Share your event",
    description: "Send the date, location, guest count and requirements.",
  },
  {
    step: "03",
    title: "Get confirmation",
    description: "The caterer accepts or declines. No advance payment.",
  },
  {
    step: "04",
    title: "Enjoy, then pay",
    description: "Pay online after the service is completed.",
  },
];

const MANAGER_STEPS = [
  {
    step: "01",
    title: "Set up business & packages",
    description: "Publish menus, per-person pricing and guest limits.",
  },
  {
    step: "02",
    title: "Review incoming requests",
    description: "Check event date, location, guest count and requirements.",
  },
  {
    step: "03",
    title: "Confirm & deliver service",
    description:
      "Accept or decline requests, then move events through preparation to completion.",
  },
  {
    step: "04",
    title: "Receive online payment",
    description:
      "Track verified Stripe settlements after the event is completed.",
  },
];


const PLATFORM_ROLES = [
  {
    icon: Users,
    role: "For Event Hosts",
    summary:
      "Discover wedding, corporate, family, and outdoor menus, compare dishes side by side, and keep bookings and receipts in one place.",
  },
  {
    icon: ChefHat,
    role: "For Catering Managers",
    summary:
      "Manage business profiles, publish custom menus, review incoming requests, advance event stages, and monitor revenue.",
  },
  {
    icon: Sparkles,
    role: "For Platform Quality",
    summary:
      "Centralized category curation, partner approval, booking moderation, and verified transaction oversight.",
  },
];

type Step = { step: string; title: string; description: string };

function Timeline({
  title,
  steps,
  circleClassName,
}: {
  title: string;
  steps: Step[];
  circleClassName: string;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6F655B]">
        {title}
      </h3>

      <ol className="mt-6 space-y-8">
        {steps.map((item, index) => (
          <li key={item.step} className="relative flex gap-5">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute -bottom-8 left-5 top-10 w-px bg-[#DFCBB2]"
              />
            )}

            <span
              className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full font-serif text-sm font-bold ${circleClassName}`}
            >
              {item.step}
            </span>

            <div>
              <h4 className="font-serif text-lg font-bold text-[#302821]">
                {item.title}
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-[#6F655B]">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="w-full bg-[#FFFCF7] text-[#302821]">
      {/* Hero */}
      <MotionReveal>
      <section className="relative overflow-hidden border-b mt-22 border-[#E9DFD1] px-4 py-20 sm:px-6 lg:py-28">
        <img
          src="/about-bannar.png"
          alt="Warm candlelit Dawat catering buffet spread"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#1B130E]/70 via-[#1F150F]/72 to-[#1B130E]/85"
        />

        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#E6B98A] uppercase">
            About Dawat
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#FFFCF7] sm:text-5xl">
            Thoughtful Catering Booking for Every Gathering
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#F3E9DC]/90 sm:text-base">
            Built for weddings, walimas, corporate lunches, and family feasts in
            Sylhet and across Bangladesh, Dawat brings transparent menus,
            reliable event tracking, and post-event payment into one calm
            workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/packages"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B77945] px-6 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C6864E]"
            >
              Explore Packages
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E6D5C1]/60 bg-[#FFFCF7]/12 px-6 text-sm font-semibold text-[#FFFCF7] backdrop-blur-sm transition hover:bg-[#FFFCF7]/22"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
      </MotionReveal>


      {/* Core Pillars */}
      <MotionReveal>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#8F5A2C] uppercase">
            Why Dawat
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
            Clarity from Menu Selection to Final Settlement
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[#E9DFD1] bg-white p-6 shadow-[0_8px_28px_rgba(48,40,33,0.04)]"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#B77945]">
                  <Icon size={20} />
                </span>
                <h3 className="mt-4 font-serif text-lg font-bold text-[#302821]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6F655B]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
      </MotionReveal>

      {/* How It Works */}
      <MotionReveal>
      <section className="border-y border-[#E9DFD1] bg-[#F5EBDD]/35 px-4 py-16 sm:px-6 lg:py-24">
        <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#8F5A2C] uppercase">
              How It Works
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
              Four Simple Steps for Customers &amp; Managers
            </h2>
          </div>
          <div className="mt-10 grid gap-12 rounded-3xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 shadow-[0_8px_28px_rgba(48,40,33,0.04)] sm:p-10 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-[#E9DFD1]">
            <div className="lg:pr-12">
              <Timeline
                title="For Customers"
                steps={CUSTOMER_STEPS}
                circleClassName="bg-[#8F5A2C] text-white"
              />
            </div>
            <div className="lg:pl-12">
              <Timeline
                title="For Managers"
                steps={MANAGER_STEPS}
                circleClassName="bg-[#302821] text-[#E6B98A]"
              />
            </div>
          </div>
        </div>
      </section>
      </MotionReveal>


      {/* Roles + CTA */}
      <MotionReveal>
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-18">
        <div className="grid gap-5 md:grid-cols-3">
          {PLATFORM_ROLES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="rounded-2xl border border-[#E9DFD1] bg-white p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-[#F5EBDD] text-[#8F5A2C]">
                    <Icon size={18} />
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#302821]">
                    {item.role}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#6F655B]">
                  {item.summary}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-3xl border border-[#DFCBB2] bg-[#302821] p-7 text-[#FFFCF7] sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="font-serif text-2xl font-bold">
              Planning an upcoming event?
            </h2>
            <p className="mt-1 text-sm text-[#E9DFD1]/85">
              Compare live published catering packages or chat with Dawat
              Assistant for tailored recommendations.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B77945] px-6 text-sm font-semibold text-white transition hover:bg-[#C6864E]"
          >
            View All Packages
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      </MotionReveal>
    </div>
  );
}
