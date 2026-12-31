"use client";

import { Suspense, useRef, useState, type ChangeEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Camera,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Minus,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/upload-image";

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pending, setPending] = useState<"email" | "google" | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const candidate = searchParams.get("returnTo");
  const returnTo =
    candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/";

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || uploadingImage) return;

    try {
      setUploadingImage(true);
      setUploadError(null);
      const uploadedUrl = await uploadImageToImgBB(file);
      setProfileImageUrl(uploadedUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload profile image.",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileImageUrl(null);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const passwordRules = [
    { label: "8+ chars", valid: password.length >= 8 },
    { label: "Uppercase", valid: /[A-Z]/.test(password) },
    { label: "Lowercase", valid: /[a-z]/.test(password) },
    { label: "Number", valid: /\d/.test(password) },
  ];

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending || uploadingImage) return;

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    const pwd = String(formData.get("password") ?? "");
    const confirmPwd = String(formData.get("confirmPassword") ?? "");

    if (pwd !== confirmPwd) {
      toast.error("Password and confirm password do not match.");
      return;
    }

    if (!passwordRules.every((rule) => rule.valid)) {
      toast.error(
        "Password must have at least 8 characters, one uppercase letter, one lowercase letter and one number.",
      );
      return;
    }

    setPending("email");

    try {
      const { error } = await signUp.email({
        name,
        email,
        password: pwd,
        image: profileImageUrl ?? "/defaultProfile.jpg",
      });

      if (error) {
        toast.error(error.message || "Unable to create your account.");
        setPending(null);
        return;
      }

      toast.success("Your account has been created successfully.");
      const candidate = new URLSearchParams(window.location.search).get("returnTo");
      const destination =
        candidate?.startsWith("/") && !candidate.startsWith("//")
          ? candidate
          : "/";
      router.replace(destination);
    } catch {
      toast.error("Unable to create your account right now. Please try again later.");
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
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F5EF] px-4 pb-12 pt-28">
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

        {/* Register Form */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: reduce ? 0 : 0.55,
            delay: reduce ? 0 : 0.08,
            ease: "easeOut",
          }}
          className="rounded-2xl border border-[#E9DFD1] bg-[#FFFCF7] px-6 py-8 shadow-[0_12px_45px_rgba(48,40,33,0.06)] sm:px-9 sm:py-10"
        >
          {/* Heading */}
          <div className="mb-6 text-center">
            <h1 className="font-serif text-2xl font-bold text-[#302821] sm:text-3xl">
              Create Your Account
            </h1>

            <p className="mt-1.5 text-sm text-[#6F655B]">
              Join Dawat and make every gathering special.
            </p>
          </div>

          <form onSubmit={handleSignUp}>
            <fieldset disabled={pending !== null} className="min-w-0">
              {/* Google Sign Up */}
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleSignIn}
                disabled={pending !== null || uploadingImage}
                className="h-12 w-full cursor-pointer gap-3 rounded-xl border-[#E9DFD1] bg-white text-sm font-medium text-[#44382E] shadow-none transition-colors hover:bg-[#F7F5EF]"
              >
                <Image src="/google.png" alt="" width={19} height={19} />
                {pending === "google" ? "Connecting..." : "Sign up with Google"}
              </Button>

              {/* Divider */}
              <div className="my-5 flex items-center gap-4">
                <Separator className="flex-1 bg-[#E9DFD1]" />
                <span className="text-xs font-medium text-[#857869]">OR</span>
                <Separator className="flex-1 bg-[#E9DFD1]" />
              </div>

              {/* Optional Profile Image with Live Preview */}
              <div className="mb-7 flex flex-col items-center">
                <div className="relative">
                  <label
                    htmlFor="profileImage"
                    className={`group relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#D5A66F] bg-[#F5EBDD] text-[#B77945] transition-all duration-300 ${
                      uploadingImage
                        ? "cursor-wait opacity-80"
                        : "cursor-pointer hover:border-[#B77945] hover:bg-[#EFE2D0]"
                    }`}
                  >
                    {uploadingImage ? (
                      <Loader2 size={24} className="animate-spin" />
                    ) : profileImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={profileImageUrl}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Camera
                        size={27}
                        strokeWidth={1.5}
                        className="transition-transform duration-300 group-hover:scale-110"
                      />
                    )}
                  </label>

                  {profileImageUrl && !uploadingImage ? (
                    <Button
                      type="button"
                      size="icon"
                      onClick={handleRemoveImage}
                      aria-label="Remove profile photo"
                      className="absolute bottom-0 right-0 h-7 w-7 cursor-pointer rounded-full border-2 border-[#FFFCF7] bg-[#302821] text-white hover:bg-[#B77945]"
                    >
                      <X size={13} />
                    </Button>
                  ) : !uploadingImage ? (
                    <label
                      htmlFor="profileImage"
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFFCF7] bg-[#B77945] text-white"
                    >
                      <span className="text-lg leading-none">+</span>
                    </label>
                  ) : null}
                </div>

                <label
                  htmlFor="profileImage"
                  className="mt-3 cursor-pointer text-xs font-medium text-[#B77945] transition-colors hover:text-[#302821]"
                >
                  {uploadingImage
                    ? "Uploading photo..."
                    : profileImageUrl
                      ? "Change Profile Photo"
                      : "Upload Profile Photo"}
                  {!uploadingImage && (
                    <span className="ml-1 text-[#A99B8A]">(Optional)</span>
                  )}
                </label>

                {uploadError && (
                  <p className="mt-1.5 text-xs font-medium text-[#B5472E]">
                    {uploadError}
                  </p>
                )}

                <input
                  ref={fileInputRef}
                  id="profileImage"
                  name="profileImage"
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </div>

              {/* Fields */}
              <div className="space-y-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="text-sm font-medium text-[#44382E]"
                  >
                    Full Name
                  </Label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A99B8A]"
                    />

                    <Input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      required
                      className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 text-base text-[#302821] placeholder:text-[#A99B8A] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
                    />
                  </div>
                </div>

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
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A99B8A]"
                    />

                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      required
                      className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 text-base text-[#302821] placeholder:text-[#A99B8A] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
                    />
                  </div>
                </div>

                {/* Password & Confirm Password */}
                <div className="space-y-2">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          autoComplete="new-password"
                          aria-describedby="password-rules"
                          placeholder="Create password"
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
                          {showPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="confirmPassword"
                        className="text-sm font-medium text-[#44382E]"
                      >
                        Confirm Password
                      </Label>

                      <div className="relative">
                        <LockKeyhole
                          size={17}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#857869]"
                        />

                        <Input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Re-enter password"
                          required
                          className="h-11 rounded-xl border-[#E9DFD1] bg-white pl-10 pr-10 text-base text-[#302821] placeholder:text-[#857869] focus-visible:border-[#B77945] focus-visible:ring-[#B77945]/20 sm:text-sm"
                        />

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-pressed={showConfirmPassword}
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 cursor-pointer rounded-lg text-[#857869] hover:bg-transparent hover:text-[#B77945]"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Live Password Rules */}
                  <ul
                    id="password-rules"
                    className="flex flex-wrap gap-x-3 gap-y-1.5 pt-1 text-[11px] sm:gap-x-4 sm:text-xs"
                  >
                    {passwordRules.map((rule) => (
                      <li
                        key={rule.label}
                        className={`inline-flex items-center gap-1 transition-colors ${
                          rule.valid
                            ? "font-medium text-[#1f4d3a]"
                            : "text-[#8b8073]"
                        }`}
                      >
                        {rule.valid ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Minus size={13} aria-hidden="true" />
                        )}
                        {rule.label}
                        <span className="sr-only">
                          {rule.valid ? " met" : " not met"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Default Role Notice */}
                <div className="rounded-xl border border-[#E9DFD1] bg-[#F7F5EF] px-4 py-3">
                  <p className="text-[11px] leading-5 text-[#81776D] sm:text-xs">
                    Your account will be registered as a{" "}
                    <span className="font-semibold text-[#B77945]">
                      Customer
                    </span>
                    . Catering Manager access requires Admin approval.
                  </p>
                </div>

                {/* Register Button */}
                <Button
                  type="submit"
                  disabled={uploadingImage}
                  aria-busy={pending === "email"}
                  className="h-12 w-full cursor-pointer rounded-xl bg-[#B77945] text-base font-semibold text-white shadow-none transition-all duration-300 hover:bg-[#98663A] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {pending === "email" ? (
                    <>
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Creating account...
                    </>
                  ) : uploadingImage ? (
                    "Uploading photo..."
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </div>
            </fieldset>
          </form>

          {/* Login Link */}
          <p className="mt-7 text-center text-sm text-[#81776D]">
            Already have an account?{" "}
            <Link
              href={
                returnTo === "/"
                  ? "/login"
                  : `/login?returnTo=${encodeURIComponent(returnTo)}`
              }
              className="font-semibold text-[#B77945] transition-colors hover:text-[#302821]"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterPageContent />
    </Suspense>
  );
}
