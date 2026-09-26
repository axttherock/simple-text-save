"use client";

import Image from "next/image";
import type { FC } from "react";

export type OwlMood = "happy" | "thinking" | "worried";
export type OwlCharacter = "ayi" | "ayo";

export interface OwlMascotProps {
  mood?: OwlMood;
  character?: OwlCharacter;
  size?: number;
  className?: string;
  ariaHidden?: boolean;
}

/** Shared owner-supplied owl artwork for both Ayo and Ayi. */
export const OwlMascot: FC<OwlMascotProps> = ({
  mood = "happy",
  character = "ayi",
  size = 88,
  className = "",
  ariaHidden = true,
}) => (
  <span
    className={`owl-mascot-container owl-mascot-${mood} owl-mascot-${character} ${className}`}
    style={{
      width: size,
      height: size,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
    }}
    aria-hidden={ariaHidden}
  >
    <Image
      src="/images/owl-mascot.png"
      alt={ariaHidden ? "" : `${character === "ayo" ? "Ayo" : "Ayi"} owl mascot`}
      width={size}
      height={size}
      sizes={`${size}px`}
      priority={size >= 92}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        transition: "transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1)",
      }}
    />
  </span>
);

export default OwlMascot;
