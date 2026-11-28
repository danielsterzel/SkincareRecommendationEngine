"use client";
import { motion, type Variants } from "motion/react";

import { Navbar } from "./navbar";

import { HeroButtons } from "./components/landing/OverviewHook";
import { HeroImage } from "./components/landing/HeroImage";
import { Sparkle } from "lucide-react";
import { Philosophy } from "./Philosophy";
const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.1 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, filter: "blur(10px)" },
  show: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

export default function Page() {
  return (
    <>
      <div className="min-h-svh flex flex-col items-center px-4">
        <div className="w-full p-6">
          <Navbar />
        </div>

        <motion.section
          id="landing"
          className="flex flex-col items-center justify-center w-full gap-10 py-8 md:grid-cols-[1fr_1.2fr] md:gap-16"
        >
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="show"
            className="w-full flex flex-col my-18 gap-12 items-center justify-center p-4 rounded-full "
          >
            <motion.span
              variants={heroItem}
              className="cursor-default font-medium bg-white px-4 py-2 border-[0.5px] border-neutral-300 text-neutral-600 text-sm shadow-md rounded-full">
              Welcome to Aurelia
            </motion.span>
            <motion.h1
              variants={heroItem}
              className="text-6xl tracking-tight font-semibold"
            >
              Skincare that reads your skin.
            </motion.h1>

            <motion.div
              variants={heroItem}
              className="w-full max-w-xl flex gap-12 items-center"
            >
              <Sparkle className="w-4 h-4 text-netural-600" />
              <p className="text-neutral-600  text-lg max-w-md text-center">
                A quick and easy way to build your routine, find new products,
                or help you achieve your skin goals.
              </p>
              <Sparkle className="w-4 h-4 text-netural-600" />
            </motion.div>

            <motion.div variants={heroItem}>
              <HeroButtons className="mt-2 justify-center" />
            </motion.div>
          </motion.div>

          <HeroImage />
        </motion.section>
      </div>
    </>
  );
}
