import Image from "next/image";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Catering Services", href: "/packages" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const accountLinks = [
  { name: "Login", href: "/login" },
  { name: "Register", href: "/register" },
  { name: "Explore Packages", href: "/packages" },
];

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    icon: FaFacebookF,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    icon: FaInstagram,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: FaLinkedinIn,
  },
  {
    name: "X",
    href: "https://x.com/",
    icon: FaXTwitter,
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#392f25] text-[#F7F5EF]">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-5 lg:py-15">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {/* Brand Information */}
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/dawat-logo.png"
                alt="Dawat Logo"
                width={160}
                height={80}
              />
            </Link>

            <p className="mt-3 max-w-[350px] text-sm leading-6 text-[#C7BDB1]">
              Discover trusted catering partners, explore diverse food packages,
              and make every celebration memorable with Dawat.
            </p>

            {/* Social Links */}
            <div className="mt-7 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#65574A] text-[#D5A66F] transition-all duration-300 hover:border-[#D5A66F] hover:bg-[#B77945] hover:text-white"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="flex gap-12 2xl:gap-20">
            {/* Quick Navigation */}
            <div>
              <h3 className="mb-7 font-serif text-lg 2xl:text-xl font-semibold">
                Quick Links
              </h3>

              <ul className="space-y-4">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[13px] 2xl:text-sm text-[#C7BDB1] transition-colors duration-300 hover:text-[#D5A66F]"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Account Links */}
            <div>
              <h3 className="mb-7 font-serif text-lg 2xl:text-xl font-semibold">
                Explore Dawat
              </h3>

              <ul className="space-y-4">
                {accountLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-[13px] 2xl:text-sm text-[#C7BDB1] transition-colors duration-300 hover:text-[#D5A66F]"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Newsletter - Static UI */}
          <div>
            <h3 className="mb-5 font-serif text-lg 2xl:text-xl font-semibold">
              Stay Connected
            </h3>

            <p className="mb-6 text-sm leading-7 text-[#C7BDB1]">
              Subscribe to our newsletter for updates, special announcements,
              and catering inspiration.
            </p>

            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email address"
                aria-label="Email address"
                className="w-full rounded-full border border-[#65574A] bg-[#44382E] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-[#A99B8A] focus:border-[#B77945]"
              />

              <button
                type="button"
                className="group flex items-center justify-center rounded-full bg-[#B77945] px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#98663A]"
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-[#65574A]/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center md:flex-row md:px-10 md:text-left">
          <p className="text-xs text-[#C7BDB1]">
            ©2026 Dawat. All rights reserved.
          </p>

          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D5A66F]">
            Every Gathering Deserves Great Food
          </p>
        </div>
      </div>
    </footer>
  );
}
