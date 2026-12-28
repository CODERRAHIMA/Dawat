"use client";

import { ArrowRight, CalendarDays } from "lucide-react";

type Props = {
  className?: string;
};

export default function BookPackageButton({ className }: Props) {
  return (
    <button
      type="button"
      onClick={() =>
        alert("You clicked the Book This Package button!")
      }
      className={
        className ??
        "inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#B77945] px-7 py-4 text-[15px] cursor-pointer font-semibold text-white shadow-sm transition-all duration-300 hover:bg-[#98663A] hover:shadow-md sm:w-auto"
      }
    >
      <CalendarDays size={19} />
      Book This Package
      <ArrowRight size={18} />
    </button>
  );
}