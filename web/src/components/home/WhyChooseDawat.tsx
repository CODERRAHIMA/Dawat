import {
  BadgeCheck,
  Utensils,
  Wallet,
  CalendarCheck,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: BadgeCheck,
    title: "Verified Catering Partners",
    description: "Connect with platform-approved catering businesses.",
  },
  {
    icon: Utensils,
    title: "Flexible Catering Packages",
    description: "Explore packages for different events and needs.",
  },
  {
    icon: Wallet,
    title: "Transparent Pricing",
    description: "View package prices clearly before booking.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Management",
    description: "Book services and track your event status easily.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Online Payments",
    description: "Make payments securely through the online payment system.",
  },
];

export default function WhyChooseDawat() {
  return (
    <section className="bg-[#F7F5EF] px-6 py-20 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold text-[#26351F] sm:text-4xl lg:text-5xl">
            Why Choose <span className="italic text-[#B77945]">Dawat?</span>
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#77736B] sm:text-base">
            Finding the right catering service should be simple. Discover
            multiple catering partners, explore their packages, and plan your
            special moments — all in one place.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="relative group rounded-xl flex flex-col justify-center items-center p-2 transition-all duration-300"
              >
                {/* Icon */}
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#F5EBDD] transition-colors duration-300 group-hover:bg-[#B77945]">
                  <Icon
                    size={26}
                    strokeWidth={1.6}
                    className="text-[#B77945] transition-colors duration-300 group-hover:text-white"
                  />
                </div>

                {/* Content */}
                <h3 className="mb-3 font-serif text-center text-lg font-semibold text-[#26351F]">
                  {feature.title}
                </h3>

                <p className="text-[14px] leading-6 text-center text-[#77736B]">
                  {feature.description}
                </p>
                {index !== features.length - 1 && (
                  <span className="absolute right-0 top-1/2 h-32 w-[1px] -translate-y-1/2 bg-[#B77945]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
