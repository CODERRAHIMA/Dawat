
"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "Packages", href: "/packages" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-[#D9C9B5]/50 bg-[#F7F5EF]/98 shadow-[0_3px_15px_rgba(38,53,31,0.06)] backdrop-blur-xl">

      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:h-24 lg:px-10">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image 
            src="/dawat-logo.png"
            alt="Dawat Logo"
            width={110}
            height={60}
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex xl:gap-10">
          {navLinks.map((link, index) => (
            <Link
              key={link.name}
              href={link.href}
              className={`relative py-2 font-sans text-[15px] font-medium transition-colors duration-300 hover:text-[#B77945] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#B77945] after:transition-all after:duration-300 ${
                index === 0
                  ? "text-[#9B7041] after:w-full"
                  : "text-[#39352F] after:w-0 hover:after:w-full"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Authentication Buttons */}
        <div className="hidden items-center gap-4 lg:flex">
          <Link
            href="/login"
            className="font-sans text-[15px] font-semibold text-[#39352F] transition-colors hover:text-[#B77945]"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-[#B77945] px-5 py-3 font-sans text-sm font-semibold text-white shadow-md shadow-[#B77945]/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#98663A] hover:shadow-lg"
          >
            Register Now
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-[#39352F] lg:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-[#D9C9B5]/50 bg-[#F7F5EF]/95 px-6 py-6 shadow-lg backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="font-sans text-sm font-medium text-[#39352F] transition-colors hover:text-[#B77945]"
              >
                {link.name}
              </Link>
            ))}

            <div className="flex items-center gap-5 border-t border-[#D9C9B5]/50 pt-5">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="font-semibold text-[#39352F]"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-[#B77945] px-6 py-3 text-sm font-semibold text-white"
              >
                Register Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
