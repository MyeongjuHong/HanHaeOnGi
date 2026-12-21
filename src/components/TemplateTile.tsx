"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { Template } from "@/lib/templates";

export function TemplateTile({ template, href, index }: { template: Template; href: string; index: number }) {
  const e = template.envelope;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 + index * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        href={href}
        className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors hover:bg-white/[0.08]"
      >
        <div
          className="relative mb-4 grid aspect-[4/3] place-items-center overflow-hidden rounded-xl"
          style={{ background: template.page.background }}
        >
          <div className="relative aspect-[3/2] w-[62%] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-2deg]">
            <div className="absolute inset-0 rounded-[3px] shadow-xl" style={{ background: e.body }} />
            <div
              className="absolute inset-0"
              style={{ background: e.flap, clipPath: "polygon(0 0,100% 0,50% 50%)" }}
            />
            <div
              className="absolute left-1/2 top-[48%] h-[22%] w-auto aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: e.seal }}
            />
          </div>
        </div>
        <p className="font-serif text-[15px] text-[#f3ecdd]">{template.name}</p>
        <p className="mt-0.5 text-xs text-[#f3ecdd]/55">{template.tagline}</p>
      </Link>
    </motion.div>
  );
}
