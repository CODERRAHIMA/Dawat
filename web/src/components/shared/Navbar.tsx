"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronDown,
  ConciergeBell,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  User,
  X,
} from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Packages", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const NAV_ICONS: Record<string, typeof Home> = {
  "/": Home,
  "/packages": ConciergeBell,
  "/about": Info,
  "/contact": PhoneCall,
};

type NavUser = {
  name: string;
  email: string;
  image?: string | null;
  role?: "CUSTOMER" | "MANAGER" | "ADMIN" | null;
};

const getAccountLinks = (role?: NavUser["role"]) => {
  const rolePath =
    role === "MANAGER"
      ? "manager"
      : role === "ADMIN"
        ? "admin"
        : "customer";

  return [
    {
      label: "Dashboard",
      href: `/dashboard/${rolePath}/overview`,
      icon: LayoutDashboard,
    },
    {
      label: "Profile",
      href: `/dashboard/${rolePath}/profile`,
      icon: User,
    },
  ];
};

const isActiveLink = (pathname: string, href: string) =>
  href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);

function useLogout(onSuccess?: () => void) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const { data, error } = await signOut();

      if (error || !data?.success) {
        toast.error("Unable to sign out. Please try again.");
        return;
      }

      onSuccess?.();
      toast.success("Signed out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { logout, isLoggingOut };
}

const DEFAULT_AVATAR = "/defaultProfile.jpg";

function UserAvatar({
  user,
  className,
}: {
  user: NavUser;
  className?: string;
}) {
  return (
    <Avatar className={className}>
      <AvatarImage
        src={user.image || DEFAULT_AVATAR}
        alt={user.name}
        referrerPolicy="no-referrer"
        className="object-cover"
      />
      <AvatarFallback className="bg-[#EFE5D5] p-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={DEFAULT_AVATAR}
          alt={user.name}
          className="h-full w-full object-cover"
        />
      </AvatarFallback>
    </Avatar>
  );
}

function UserPopover({ user }: { user: NavUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, isLoggingOut } = useLogout(() => setIsOpen(false));
  const accountLinks = getAccountLinks(user.role);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Open account menu"
        className="group flex cursor-pointer items-center gap-2 rounded-full bg-transparent hover:bg-[#f5f0e8] text-[#FAF6F0] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#9e713d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
      >
        <UserAvatar
          user={user}
          className="size-12 border border-[#C89B54]/60 bg-[#EFE5D5] text-[#6E4B1F] ring-2 ring-[#FAF6F0]/40"
        />
        <ChevronDown
          aria-hidden="true"
          className="size-6 text-[#2B241E] transition-transform duration-200 group-aria-expanded:rotate-180"
        />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={12}
        className="w-75 overflow-hidden rounded-2xl border-[#E6DDD0] bg-[#FAF6F0] p-0 text-[#2B241E] shadow-[0_16px_48px_rgba(43,36,30,0.16)]"
      >
        <PopoverHeader className="flex-row items-center gap-3 border-b border-[#E6DDD0] bg-[#F3ECE0]/60 px-4 py-3 text-left">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <PopoverTitle className="truncate font-serif text-[17px] font-bold leading-snug text-[#2B241E]">
                {user.name}
              </PopoverTitle>
              {user.role && (
                <span className="shrink-0 rounded-full border border-[#B08D57]/35 bg-[#B08D57]/12 px-2.5 py-1 text-[10px] font-semibold uppercase leading-none tracking-[0.14em] text-[#7D5E2E]">
                  {user.role.replaceAll("_", " ")}
                </span>
              )}
            </div>
            <PopoverDescription className="truncate text-sm text-[#6F655C]">
              {user.email}
            </PopoverDescription>
          </div>
        </PopoverHeader>

        <div className="px-2">
          {accountLinks.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#2B241E] transition-colors hover:bg-[#F2E9DB] hover:text-[#7A4F1D]"
            >
              <Icon className="size-[18px] text-[#B67E3D]" />
              {label}
            </Link>
          ))}
        </div>

        <div className="border-t border-[#E6DDD0] p-2">
          <button
            type="button"
            onClick={logout}
            disabled={isLoggingOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A63A32] transition-colors hover:bg-[#F8E6E4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut className="size-[18px]" />
            {isLoggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function AuthButtons() {
  return (
    <>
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
    </>
  );
}

function MobileMenu({
  user,
  pathname,
  onClose,
}: {
  user: NavUser | null;
  pathname: string;
  onClose: () => void;
}) {
  const { logout, isLoggingOut } = useLogout(onClose);
  const accountLinks = getAccountLinks(user?.role);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs lg:hidden"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="Mobile navigation"
        className="ml-auto flex h-dvh w-[80%] max-w-sm flex-col bg-[#FAF6F0] text-[#2B241E] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6DDD0] px-5 py-4">
          <Link href="/" onClick={onClose} aria-label="Dawat home">
            <Image
              src="/dawat-logo.png"
              alt="Dawat Logo"
              width={110}
              height={60}
              priority
            />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-[#3D352E] transition-colors hover:bg-[#EFE7DA]"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5 px-4 py-5">
          {NAV_LINKS.map((link) => {
            const isActive = isActiveLink(pathname, link.href);
            const Icon = NAV_ICONS[link.href] ?? Home;

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors ${
                  isActive
                    ? "border-l-[3px] border-[#B67E3D] bg-[#F2E9DB] text-[#7A4F1D]"
                    : "text-[#2B241E] hover:bg-[#F2E9DB]/60"
                }`}
              >
                <Icon
                  className={`size-[18px] ${
                    isActive ? "text-[#7A4F1D]" : "text-[#B67E3D]"
                  }`}
                />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Account / Auth Section */}
        <div className="mt-auto border-t border-[#E6DDD0] px-4 py-5">
          {user ? (
            <>
              <div className="rounded-2xl bg-[#261E18] p-4 text-[#FAF6F0]">
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    user={user}
                    className="size-12 shrink-0 border border-[#C89B54]/60 text-sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-bold text-[#FAF6F0]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#C7B9AA]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {accountLinks.map(({ label, href, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={onClose}
                      className="flex items-center justify-center gap-2 rounded-xl border border-[#C89B54]/30 bg-[#3A2E25]/80 px-3 py-2.5 text-xs font-medium text-[#FAF6F0] transition-colors hover:border-[#C89B54]"
                    >
                      <Icon className="size-4 text-[#E8C896]" />
                      {label}
                    </Link>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                disabled={isLoggingOut}
                className="mt-3 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2.5 text-sm font-medium text-[#A63A32] transition-colors hover:bg-[#F8E6E4] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-[18px]" />
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2.5">
              <Link
                href="/register"
                onClick={onClose}
                className="rounded-full bg-[#B77945] px-5 py-3 text-center text-sm font-semibold text-white"
              >
                Register Now
              </Link>
              <Link
                href="/login"
                onClick={onClose}
                className="rounded-full border border-[#D9C9B5] px-5 py-2.5 text-center text-sm font-semibold text-[#39352F]"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const user: NavUser | null = session?.user
    ? {
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: session.user.role,
      }
    : null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-[#D9C9B5]/50 bg-[#F7F5EF]/98 shadow-[0_3px_15px_rgba(38,53,31,0.06)] backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:h-22 lg:px-10"
      >
        {/* Logo */}
        <Link href="/" aria-label="Dawat home" className="flex items-center">
          <Image
            src="/dawat-logo.png"
            alt="Dawat Logo"
            width={110}
            height={60}
            priority
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex xl:gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = isActiveLink(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex items-center gap-2 py-2 font-sans text-[15px] font-medium transition-colors duration-300 hover:text-[#B77945] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#B77945] after:transition-all after:duration-300 ${
                  isActive
                    ? "text-[#9B7041] after:w-full"
                    : "text-[#39352F] after:w-0 hover:after:w-full"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop auth area */}
        <div className="hidden items-center gap-4 lg:flex">
          {isPending ? (
            <div
              aria-label="Loading session"
              className="h-11 w-[72px] animate-pulse rounded-full bg-[#E9DFD1]"
            />
          ) : user ? (
            <UserPopover user={user} />
          ) : (
            <AuthButtons />
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="text-[#39352F] lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {isMenuOpen && (
        <MobileMenu
          user={isPending ? null : user}
          pathname={pathname}
          onClose={() => setIsMenuOpen(false)}
        />
      )}
    </header>
  );
}
