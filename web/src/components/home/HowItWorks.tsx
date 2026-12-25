"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fadeUpVariants, staggerVariants } from "../utils/animation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const accent = "#E8C49A";

const art = {
  menu: (
    <>
      <path d="M48 28c-10-8-23-7-32-3v46c9-4 22-5 32 3 10-8 23-7 32-3V25c-9-4-22-5-32 3Z" fill={accent} />
      <path d="M48 28v46M24 38h14M24 48h14M58 38h14M58 48h9" />
    </>
  ),
  calendar: (
    <>
      <rect x="14" y="22" width="54" height="50" rx="6" />
      <path d="M14 36h54M28 16v12M54 16v12M26 48h10M26 60h10" />
      <path d="M66 46c-9 0-15 7-15 14 0 10 15 22 15 22s15-12 15-22c0-7-6-14-15-14Z" fill={accent} />
      <circle cx="66" cy="61" r="4" />
    </>
  ),
  confirm: (
    <>
      <rect x="14" y="30" width="60" height="42" rx="5" />
      <path d="m16 34 28 22 28-22" />
      <circle cx="70" cy="66" r="15" fill={accent} />
      <path d="m63 66 5 5 9-10" />
    </>
  ),
  cloche: (
    <>
      <path d="M18 66a30 30 0 0 1 60 0Z" fill={accent} />
      <path d="M10 66h76M20 76h56" />
      <circle cx="48" cy="32" r="4" />
      <path className="steam" d="M30 30c-5-6 4-9-1-16" />
      <path className="steam" d="M66 30c-5-6 4-9-1-16" />
    </>
  ),
  chef: (
    <>
      <path d="M28 56c-18-2-15-28 5-24 3-18 27-18 30 0 20-4 23 22 5 24v10H28Z" fill={accent} />
      <path d="M28 76h40M40 56v-8M56 56v-8" />
    </>
  ),
  pot: (
    <>
      <path d="M22 44h52v22a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12Z" fill={accent} />
      <path d="M14 52h8M74 52h8M18 36h60M42 36v-5h12v5" />
      <path className="steam" d="M32 26c-5-5 4-7 0-13" />
      <path className="steam" d="M64 26c-5-5 4-7 0-13" />
    </>
  ),
  bell: (
    <>
      <path d="M26 64V46a22 22 0 0 1 44 0v18l8 8H18Z" fill={accent} />
      <path d="M48 24v-8M40 80a8 8 0 0 0 16 0M14 36l6-10M82 36l-6-10" />
    </>
  ),
  done: (
    <>
      <path d="M24 16h48v64l-8-5-8 5-8-5-8 5-8-5-8 5Z" />
      <circle cx="48" cy="42" r="15" fill={accent} />
      <path d="m41 42 5 5 9-10M34 66h28" />
    </>
  ),
};

const flows = [
  {
    value: "customer",
    label: "For customers",
    steps: [
      { title: "Explore packages", text: "Compare menus, prices and minimum guests.", art: "menu" },
      { title: "Share your event", text: "Send the date, location, guest count and requirements.", art: "calendar" },
      { title: "Get confirmation", text: "The caterer accepts or declines. No advance payment.", art: "confirm" },
      { title: "Enjoy, then pay", text: "Pay online after the service is completed.", art: "cloche" },
    ],
  },
  {
    value: "manager",
    label: "For catering managers",
    steps: [
      { title: "Become a partner", text: "Register, contact us and an admin upgrades your account.", art: "chef" },
      { title: "Publish packages", text: "Add your menu, price per person and minimum guests.", art: "pot" },
      { title: "Review requests", text: "Accept or reject bookings based on availability.", art: "bell" },
      { title: "Serve and complete", text: "Update progress and mark the event completed.", art: "done" },
    ],
  },
] as const;

const css = `
@media (prefers-reduced-motion: no-preference) {
  .plate-in { animation: plate-in .5s ease-out backwards; }
  .plate { transition: transform .35s ease; }
  .step:hover .plate { transform: translateY(-6px) rotate(-6deg); }
  .steam { animation: steam 2.4s ease-in-out infinite; }
}
@keyframes plate-in { from { opacity: 0; transform: scale(.85); } }
@keyframes steam { 50% { opacity: .2; transform: translateY(-5px); } }
`;

const triggerClass =
  "h-10 rounded-full cursor-pointer px-5 text-sm text-[#24301F] hover:text-[#24301F] data-active:bg-[#B77945] data-active:text-white data-active:hover:text-white data-[state=active]:bg-[#B77945] data-[state=active]:text-white data-[state=active]:hover:text-white";

export default function HowItWorks() {
  const reduce = useReducedMotion();
  const container = staggerVariants(reduce, 0.12, "show");
  const item = fadeUpVariants(reduce, 24, 0.6, "show");

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-20 bg-[#EFE8DB] py-20 lg:py-24"
    >
      <style>{css}</style>

      <Tabs defaultValue="customer" className="mx-auto max-w-7xl items-center gap-0 px-6">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: "some" }}
          className="flex flex-col items-center"
        >
          <motion.h2
            variants={item}
            id="how-it-works-title"
            className="text-center font-serif text-3xl font-bold text-[#24301F] sm:text-4xl"
          >
            How <em className="text-[#B57A45]">Dawat</em> works
          </motion.h2>

          <motion.div variants={item}>
            <TabsList className="mt-6 h-auto! flex-wrap rounded-3xl bg-white/70 p-1">
              {flows.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className={triggerClass}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </motion.div>
        </motion.div>

        {flows.map(({ value, steps }) => (
          <TabsContent key={value} value={value} className="relative mt-14 w-full">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 208"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-0 hidden h-52 w-full lg:block"
            >
              <path
                d="M125 80C250 80 250 128 375 128S500 80 625 80 750 128 875 128"
                fill="none"
                stroke="#B57A45"
                strokeWidth="2"
                strokeDasharray="6 8"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <motion.ol
              variants={container}
              initial="hidden"
              animate="show"
              className="relative grid gap-y-9 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4"
            >
              {steps.map(({ title, text, art: icon }, index) => (
                <motion.li
                  key={title}
                  variants={item}
                  className={`step flex flex-col items-center px-3 text-center ${index % 2 ? "lg:mt-12" : ""}`}
                >
                  <div className="plate-in" style={{ animationDelay: `${index * 120}ms` }}>
                    <div className="plate relative flex h-28 w-28 items-center justify-center rounded-full bg-white shadow-lg shadow-[#24301F]/10 sm:h-40 sm:w-40">
                      <span className="absolute inset-2 rounded-full border border-[#B57A45]/40 sm:inset-3" />
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 96 96"
                        className="relative h-16 w-16 sm:h-24 sm:w-24"
                        fill="none"
                        stroke="#24301F"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {art[icon]}
                      </svg>
                      <span className="absolute -top-1 right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#B57A45] font-serif text-xs font-bold text-white sm:right-3 sm:h-9 sm:w-9 sm:text-sm">
                        {index + 1}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 font-serif text-lg font-bold text-[#24301F] sm:mt-6">
                    {title}
                  </h3>
                  <p className="mt-1.5 max-w-56 text-sm leading-relaxed text-[#5F5B52] sm:mt-2">
                    {text}
                  </p>
                </motion.li>
              ))}
            </motion.ol>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
