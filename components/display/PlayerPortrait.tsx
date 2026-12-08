"use client";

import Image from "next/image";
import { AuctionPlayer } from "@/lib/types";

interface PlayerPortraitProps {
  player: AuctionPlayer;
  size?: "large" | "medium" | "small";
  className?: string;
}

const sizeClasses = {
  large: "w-[320px] h-[420px]",
  medium: "w-[200px] h-[260px]",
  small: "w-[120px] h-[160px]",
};

export function PlayerPortrait({ player, size = "large", className = "" }: PlayerPortraitProps) {
  const photoFile = player.PhotoFile || "default.png";

  return (
    <div className={`player-portrait relative ${sizeClasses[size]} ${className}`}>
      <Image
        src={`/players/${photoFile}`}
        alt={player.Name}
        fill
        priority
        className="object-cover transition-transform duration-700 ease-out hover:scale-[1.02]"
        sizes={size === "large" ? "320px" : size === "medium" ? "200px" : "120px"}
      />
      {/* Subtle gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
      {/* Gold accent border */}
      <div className="absolute inset-0 border-2 border-gold/30 rounded-xl pointer-events-none" />
    </div>
  );
}