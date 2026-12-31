"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signIn } from "@/lib/auth-client";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState<"email" | "google" | null>(null);
  const candidate = searchParams.get("returnTo");
  const returnTo =
    candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/";

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    setPending("email");

    try {
      const { error } = await signIn.email({
        email,
        password,
        rememberMe: true,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        setPending(null);
        return;
      }

      toast.success("Welcome back!");
      const candidate = new URLSearchParams(window.location.search).get("returnTo");
      const destination =
        candidate?.startsWith("/") && !candidate.startsWith("//")
          ? candidate
          : "/";
      router.replace(destination);
    } catch {
      toast.error("Unable to sign you in right now. Please try again.");
      setPending(null);
    }
  };

  async function handleGoogleSignIn() {
    setPending("google");

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: returnTo,
      });

      if (error) {
        toast.error(error.message || "Unable to continue with Google.");
      } else {
        toast.success("Google Signin Successful.");
      }
    } catch {
      toast.error("Unable to continue with Google right now. Please try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5EF] px-4 pb-12 pt-15 sm:pt-28">
      <div className="w-full max-w-[540px]">
        {/* Back to Home */}
        <motion.div
          initial={{ opacity: 0, x: reduce ? 0 : -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: "easeOut" }}
        >
          <Link
          href="/"
          className="group mb-4 inline-flex items-center gap-2 rounded-full px-2 py-1 text-sm font-medium text-[#81776D] transition-colors hover:text-[#B77945]"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            Back to Home
          </Link>
        </motion.div>

        {/* Login Form */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.08, ease: "easeOut" }}
          className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-8 shadow-[0_12px_45px_rgba(48,40,33,0.06)] sm:px-9 sm:py-10"
        >
          {/* Heading */}
          <div className="mb-6 text-center">
            <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
              Welcome Back
            </h1>

            <p className="mt-1.5 text-xs text-[#6F655B] sm:text-sm">
              Sign in to manage your bookings and catering plans.
            </p>
          </div>

          <form onSubmit={handleSignIn}>
            <fieldset disabled={pending !== null} className="min-w-0">
              {/* Google Sign In */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleSignIn}
                disabled={pending !== null}
                className="h-12 w-full cursor-pointer gap-3 rounded-xl border-[#E9DFD1] bg-white text-sm font-medium text-[#44382E] shadow-none transition-colors hover:bg-[#F7F5EF]"
              >
                <Image src="/google.png" alt="" width={19} height={19} />
                {pending === "google" ? "Connecting..." : "Sign in with Google"}
              </Button>

              {/* Divider */}
              <div className="my-5 flex items-center gap-4">
                <Separator className="flex-1 bg-[#E9DFD1]" />
                <span className="text-xs font-medium text-[#857869]">OR</span>
                <Separator className="flex-1 bg-[#E9DFD1]" />
              </div>

              {/* Fields */}
              <div className="space-y-4">
                {/* Email */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium text-[#44382E]"
                  >
                    Email Address
                  </Label>

                  <div className="relative">
                    <Mail
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#857869]"
                    />

                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 text-base text-[#302821] placeholder:text-[#857869] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-[#44382E]"
                  >
                    Password
                  </Label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#857869]"
                    />

                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      required
                      className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 pr-10 text-base text-[#302821] placeholder:text-[#857869] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-pressed={showPassword}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 cursor-pointer rounded-lg text-[#857869] hover:bg-transparent hover:text-[#B77945]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </Button>
                  </div>
                </div>

                {/* Login Button */}
                <Button
                  type="submit"
                  aria-busy={pending === "email"}
                  className="mt-2 h-12 w-full cursor-pointer rounded-xl bg-[#B77945] text-base font-semibold text-white shadow-none transition-all duration-300 hover:bg-[#98663A] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pending === "email" ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </div>
            </fieldset>
          </form>

          {/* Register Link */}
          <p className="mt-7 text-center text-sm text-[#81776D]">
            Don&apos;t have an account?{" "}
            <Link
              href={
                returnTo === "/"
                  ? "/register"
                  : `/register?returnTo=${encodeURIComponent(returnTo)}`
              }
              className="font-semibold text-[#B77945] transition-colors hover:text-[#302821]"
            >
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}