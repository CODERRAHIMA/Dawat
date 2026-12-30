import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Users,
  Tag,
  MapPin,
  Utensils,
  ConciergeBell,
} from "lucide-react";

import BookPackageButton from "@/components/packages/BookPackageButton";
import MenuItemCard, {
  type MenuItem,
} from "@/components/packages/MenuItemCard";
import PackageImageGallery from "@/components/packages/PackageImageGallery";
import MotionReveal from "@/components/utils/MotionReveal";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PackageDetails = {
  _id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number | null;
  images: string[];
  menuItems: MenuItem[];
  additionalInfo: string[];
  currency: string;
  status: string;
  businessId: {
    _id: string;
    businessName: string;
    address: string;
    logo: string | null;
  };
};

type PackageResponse = {
  success: boolean;
  message: string;
  data: PackageDetails;
};

async function getPackage(id: string): Promise<PackageDetails | null> {
  try {
    const response = await fetch(`${API_URL}/packages/${id}`, {
      cache: "no-store",
    });

    if (!response.ok) return null;

    const result = (await response.json()) as PackageResponse;

    if (!result.success || !result.data) return null;

    return result.data;
  } catch {
    return null;
  }
}

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = await getPackage(id);

  if (!pkg) {
    return (
      <main className="min-h-screen bg-[#F7F5EF] px-6 pb-20 pt-32">
        <div className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-16 text-center">
          <h1 className="font-serif text-3xl font-bold text-[#302821]">
            Package not found
          </h1>
          <p className="mt-3 text-sm text-[#6F655B]">
            This catering package may no longer be available.
          </p>
          <Link
            href="/packages"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#B77945] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#98663A]"
          >
            <ArrowLeft size={16} />
            Back to Packages
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] pb-20 pt-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Breadcrumb */}
        <MotionReveal>
          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex flex-wrap items-center gap-2 text-[11px] sm:text-sm text-[#81776D]"
          >
            <Link href="/" className="transition hover:text-[#B77945]">
              Home
            </Link>
            <span>/</span>
            <Link href="/packages" className="transition hover:text-[#B77945]">
              Packages
            </Link>
            <span>/</span>
            <span className="font-medium text-[#44382E]">{pkg.name}</span>
          </nav>
        </MotionReveal>

        {/* Hero */}
        <MotionReveal delay={0.08}>
          <section className="grid items-start gap-9 lg:grid-cols-2 lg:gap-12">
            {/* Image Gallery */}
            <PackageImageGallery images={pkg.images} packageName={pkg.name} />

            {/* Package Information */}
            <div className="flex flex-col">
              <span className="w-fit rounded-full bg-[#F3E4D0] px-4 py-1.5 text-sm font-semibold text-[#89572F]">
                {pkg.category}
              </span>

              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#302821] sm:text-5xl">
                {pkg.name}
              </h1>

              <p className="mt-4 text-base leading-7 text-[#6F655B]">
                {pkg.shortDescription}
              </p>

              <div className="my-6 h-px bg-[#E9DFD1]" />

              {/* Package Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="border-r border-[#E9DFD1] pr-2">
                  <Users size={21} className="mb-2 text-[#B77945]" />
                  <p className="text-xs text-[#81776D] sm:text-sm">
                    Min Guests
                  </p>
                  <p className="mt-1 font-serif text-[26px] font-bold text-[#302821]">
                    {pkg.minGuests}
                  </p>
                </div>

                <div className="border-r border-[#E9DFD1] px-2">
                  <Users size={21} className="mb-2 text-[#B77945]" />
                  <p className="text-xs text-[#81776D] sm:text-sm">
                    Max Guests
                  </p>
                  <p className="mt-1 font-serif text-[26px] font-bold text-[#302821]">
                    {pkg.maxGuests ?? "—"}
                  </p>
                </div>

                <div className="pl-2">
                  <Tag size={21} className="mb-2 text-[#B77945]" />
                  <p className="text-xs text-[#81776D] sm:text-sm">
                    Price / Person
                  </p>
                  <p className="mt-1 font-serif text-[26px] font-bold text-[#302821]">
                    ৳{pkg.pricePerPerson.toLocaleString("en-BD")}
                  </p>
                </div>
              </div>

              <p className="mt-6 text-base leading-7 text-[#6F655B]">
                {pkg.description}
              </p>

              {/* Business */}
              <div className="mt-5 flex items-center gap-2 text-sm text-[#81776D]">
                <MapPin size={16} className="shrink-0 text-[#B77945]" />
                <span>
                  Provided by{" "}
                  <span className="font-semibold text-[#44382E]">
                    {pkg.businessId?.businessName}
                  </span>
                  {pkg.businessId?.address
                    ? ` · ${pkg.businessId.address}`
                    : ""}
                </span>
              </div>

              {/* Booking */}
              <div className="mt-7">
                <BookPackageButton
                  packageId={pkg._id}
                  packageName={pkg.name}
                  pricePerPerson={pkg.pricePerPerson}
                  minGuests={pkg.minGuests}
                  maxGuests={pkg.maxGuests}
                />
              </div>
            </div>
          </section>
        </MotionReveal>

        {/* Menu Items */}
        <MotionReveal delay={0.08} className="mt-16">
          <section>
            <div className="mb-6 flex items-center gap-5">
              <h2 className="shrink-0 font-serif text-3xl font-bold text-[#302821]">
                Menu Items
              </h2>
              <div className="h-px flex-1 bg-[#E9DFD1]" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pkg.menuItems.map((item, index) => (
                <MenuItemCard
                  key={item._id ?? `${item.name}-${index}`}
                  item={item}
                />
              ))}
            </div>
          </section>
        </MotionReveal>

        {/* About & Additional Information */}
        <MotionReveal delay={0.08} className="mt-14">
          <section className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <div className="mb-5 flex items-center gap-5">
                <h2 className="shrink-0 font-serif text-3xl font-bold text-[#302821]">
                  About This Package
                </h2>
                <div className="h-px flex-1 bg-[#B77945]" />
              </div>

              <p className="text-base leading-7 text-[#6F655B]">
                {pkg.description}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F5E6D2] text-[#B77945]">
                    <ConciergeBell size={23} />
                  </span>
                  <span className="text-sm font-medium text-[#44382E]">
                    Professional Service
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F5E6D2] text-[#B77945]">
                    <Utensils size={23} />
                  </span>
                  <span className="text-sm font-medium text-[#44382E]">
                    Quality Menu
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#F5E6D2] text-[#B77945]">
                    <Users size={23} />
                  </span>
                  <span className="text-sm font-medium text-[#44382E]">
                    Guest Friendly
                  </span>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-[#302821]">
                Additional Information
              </h2>

              <ul className="mt-5 space-y-3">
                {pkg.additionalInfo.map((info, index) => (
                  <li
                    key={`${info}-${index}`}
                    className="flex items-start gap-3 text-sm leading-6 text-[#5E5349]"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-[#B77945]"
                    />
                    {info}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </MotionReveal>
      </div>
    </main>
  );
}
