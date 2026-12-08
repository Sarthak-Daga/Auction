"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const SPONSOR_LOGOS = [
  "/logos/sponsor1.png",
  "/logos/sponsor2.jpg",
  "/logos/sponsor3.jpg",
];

// Duplicate logos for seamless infinite scroll
const MARQUEE_LOGOS = [...SPONSOR_LOGOS, ...SPONSOR_LOGOS, ...SPONSOR_LOGOS];

export function SponsorMarquee({ className = "" }: { className?: string }) {
  return (
    <div className={`sponsor-marquee ${className}`} role="region" aria-label="Sponsors">
      <motion.div
        className="sponsor-track"
        animate={{ x: ["0%", "-33.333%"] }}
        transition={{
          repeat: Infinity,
          duration: 25,
          ease: "linear",
        }}
        style={{ willChange: "transform" }}
      >
        {MARQUEE_LOGOS.map((logo, i) => (
          <div key={i} className="w-40 h-5 flex items-center justify-center">
            <Image
              src={logo}
              alt={`Sponsor ${(i % 3) + 1}`}
              width={160}
              height={80}
              className="sponsor-logo object-contain"
              sizes="160px"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}