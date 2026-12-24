
"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Packages", href: "/packages" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8DFD0] bg-[#F7F5EF]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-3xl font-bold italic tracking-wide text-[#647F52]"
        >
          <Image 
            src="/dawat-logo.png"
            alt="Dawat Logo"
            width={110}
            height={60}
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-[#26351F] transition-colors hover:text-[#B77945]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <Link
            href="/packages"
            className="bg-[#B77945] px-5 py-2.5 text-md font-medium text-white transition-colors hover:bg-[#956037]"
          >
            Book an Event
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-[#26351F] md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-[#E8DFD0] bg-[#F7F5EF] px-6 py-5 md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-sm font-medium text-[#26351F] hover:text-[#B77945]"
              >
                {link.name}
              </Link>
            ))}

            <Link
              href="/packages"
              onClick={() => setIsOpen(false)}
              className="w-fit bg-[#B77945] px-6 py-3 text-sm font-medium text-white hover:bg-[#956037]"
            >
              Book an Event
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
