"use client";

import { motion, type Variants } from "motion/react";
import { SiteHeader } from "./components/shell/SiteHeader";
import { HeroImage } from "./components/landing/HeroImage";
import { ButtonLink } from "./ui/Button";

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Page() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />

      <main>
        <motion.section
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="mx-auto grid max-w-6xl items-end gap-8 px-5 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16 lg:px-12 lg:pt-24"
        >
          <motion.h1
            variants={heroItem}
            className="max-w-[13ch] text-[42px] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[54px] lg:text-[60px]"
          >
            Skincare that reads your skin.
          </motion.h1>

          <motion.div variants={heroItem} className="lg:pb-2">
            <p className="text-[17px] leading-relaxed text-muted">
              A short skin quiz, a routine built around your answers, and a
              Skin Space that keeps up as your skin changes.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <ButtonLink href="/initial-analysis" size="lg">
                Build my routine
              </ButtonLink>
              <ButtonLink href="#how-it-works" variant="secondary" size="lg">
                How it works
              </ButtonLink>
            </div>
          </motion.div>
        </motion.section>

        <section
          id="how-it-works"
          className="mx-auto mt-14 max-w-6xl scroll-mt-6 px-3 pb-24 sm:px-5 lg:mt-20 lg:px-8"
        >
          <HeroImage />
        </section>
      </main>
    </div>
  );
}
