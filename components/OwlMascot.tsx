"use client";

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

/**
 * AYAM Strategies — Redesigned Owl Mascot (Ayi & Ayo)
 * 
 * Character design proportions based on Phase 8 build spec:
 * - ~1:1 head-to-body ratio (head is large, friendly, and approachable)
 * - Large expressive eyes with white catchlight highlight dots
 * - Stubby, short, rounded limbs (no sharp joints or long wings)
 * - Completely rounded corners on body, ears, scarf, and feet
 * - Signature warm terracotta/amber scarf
 * - Dynamic mood states (Happy, Thinking, Worried) with 500ms smooth transitions
 */
export const OwlMascot: FC<OwlMascotProps> = ({
  mood = "happy",
  character = "ayi",
  size = 88,
  className = "",
  ariaHidden = true,
}) => {
  // Primary character palette based on Phase 8 color system
  const mainFeatherColor = character === "ayo" ? "#4A634C" : "#5F7A61";
  const darkFeatherColor = character === "ayo" ? "#344736" : "#3F5442";
  const bellyColor = "#EDE6D8";
  const bellyInnerColor = "#E2D9C7";
  const eyeColor = "#22211D";
  const beakColor = "#C97A4A";
  const scarfColor = "#C97A4A";
  const scarfAccent = "#B3673A";

  // Eyebrow and pupil transformations based on mood
  let leftBrowTransform = "rotate(0deg)";
  let rightBrowTransform = "rotate(0deg)";
  let pupilOffsetX = 0;
  let pupilOffsetY = 0;
  let mouthPath = "M 57 66 Q 60 69 63 66"; // gentle smile

  if (mood === "thinking") {
    leftBrowTransform = "translateY(-1px) rotate(-6deg)";
    rightBrowTransform = "translateY(-4px) rotate(14deg)"; // one brow raised
    pupilOffsetX = 2.5; // looking up & aside
    pupilOffsetY = -2.5;
    mouthPath = "M 58 67 Q 60 67 62 67"; // neutral/thinking mouth
  } else if (mood === "worried") {
    leftBrowTransform = "translateY(1px) rotate(14deg)"; // furrowed
    rightBrowTransform = "translateY(1px) rotate(-14deg)";
    pupilOffsetX = 0;
    pupilOffsetY = 1;
    mouthPath = "M 57 68 Q 60 65 63 68"; // slight concerned line
  }

  return (
    <div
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
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          overflow: "visible",
          transition: "transform 500ms cubic-bezier(0.22, 0.61, 0.36, 1)",
        }}
      >
        {/* Soft ground shadow */}
        <ellipse cx="60" cy="114" rx="30" ry="5" fill="rgba(43, 42, 38, 0.12)" />

        {/* Feet: short, stubby, rounded */}
        <g fill={beakColor}>
          <rect x="44" y="106" width="10" height="7" rx="3.5" />
          <rect x="66" y="106" width="10" height="7" rx="3.5" />
        </g>

        {/* Lower Body: Plump, compact, completely rounded */}
        <path
          d="M 34 68 C 34 58, 86 58, 86 68 C 86 94, 82 110, 60 110 C 38 110, 34 94, 34 68 Z"
          fill={mainFeatherColor}
        />

        {/* Belly Patch (soft warm cream) */}
        <path
          d="M 42 74 C 42 66, 78 66, 78 74 C 78 96, 74 106, 60 106 C 46 106, 42 96, 42 74 Z"
          fill={bellyColor}
        />
        {/* Subtle belly feather marks */}
        <path
          d="M 54 84 Q 60 87 66 84 M 52 92 Q 60 95 68 92"
          stroke={bellyInnerColor}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Stubby, rounded wings */}
        <g fill={darkFeatherColor}>
          {/* Left wing */}
          <path
            d="M 34 69 C 27 75, 27 92, 36 96 C 38 97, 40 88, 38 80 C 37 74, 35 71, 34 69 Z"
            style={{
              transition: "transform 500ms var(--ease)",
              transformOrigin: "34px 69px",
            }}
          />
          {/* Right wing */}
          <path
            d="M 86 69 C 93 75, 93 92, 84 96 C 82 97, 80 88, 82 80 C 83 74, 85 71, 86 69 Z"
            style={{
              transition: "transform 500ms var(--ease)",
              transformOrigin: "86px 69px",
            }}
          />
        </g>

        {/* Head: Generous 1:1 proportion, cute rounded silhouette */}
        <g>
          {/* Rounded ear tufts */}
          <path
            d="M 28 32 C 26 18, 38 14, 46 25 C 40 28, 33 29, 28 32 Z"
            fill={darkFeatherColor}
          />
          <path
            d="M 92 32 C 94 18, 82 14, 74 25 C 80 28, 87 29, 92 32 Z"
            fill={darkFeatherColor}
          />

          {/* Main head circle (large, wide, friendly) */}
          <ellipse cx="60" cy="42" rx="34" ry="30" fill={mainFeatherColor} />

          {/* Face mask / spectacle area (lighter contrast) */}
          <ellipse cx="46" cy="44" rx="15" ry="16" fill={bellyColor} />
          <ellipse cx="74" cy="44" rx="15" ry="16" fill={bellyColor} />
        </g>

        {/* Eyes & Catchlights */}
        <g>
          {/* Left Eye */}
          <g style={{ transition: "transform 400ms var(--ease)" }}>
            <ellipse
              cx={46 + pupilOffsetX}
              cy={44 + pupilOffsetY}
              rx="7.5"
              ry="9"
              fill={eyeColor}
              style={{ transition: "all 400ms var(--ease)" }}
            />
            {/* Catchlight dot (sparkle) */}
            <circle
              cx={44 + pupilOffsetX * 0.7}
              cy={41 + pupilOffsetY * 0.7}
              r="2.4"
              fill="#FFFFFF"
            />
            <circle
              cx={48 + pupilOffsetX * 0.7}
              cy={47 + pupilOffsetY * 0.7}
              r="1"
              fill="#FFFFFF"
            />
          </g>

          {/* Right Eye */}
          <g style={{ transition: "transform 400ms var(--ease)" }}>
            <ellipse
              cx={74 + pupilOffsetX}
              cy={44 + pupilOffsetY}
              rx="7.5"
              ry="9"
              fill={eyeColor}
              style={{ transition: "all 400ms var(--ease)" }}
            />
            {/* Catchlight dot (sparkle) */}
            <circle
              cx={72 + pupilOffsetX * 0.7}
              cy={41 + pupilOffsetY * 0.7}
              r="2.4"
              fill="#FFFFFF"
            />
            <circle
              cx={76 + pupilOffsetX * 0.7}
              cy={47 + pupilOffsetY * 0.7}
              r="1"
              fill="#FFFFFF"
            />
          </g>

          {/* Eyebrows with soft transitions */}
          <g stroke={darkFeatherColor} strokeWidth="2.5" strokeLinecap="round">
            {/* Left brow */}
            <line
              x1="39"
              y1="31"
              x2="52"
              y2="31"
              style={{
                transformOrigin: "45px 31px",
                transform: leftBrowTransform,
                transition: "transform 450ms var(--ease)",
              }}
            />
            {/* Right brow */}
            <line
              x1="68"
              y1="31"
              x2="81"
              y2="31"
              style={{
                transformOrigin: "75px 31px",
                transform: rightBrowTransform,
                transition: "transform 450ms var(--ease)",
              }}
            />
          </g>
        </g>

        {/* Tiny, friendly rounded beak */}
        <path
          d="M 57 47 C 57 47, 60 45, 63 47 C 64 52, 62 57, 60 58 C 58 57, 56 52, 57 47 Z"
          fill={beakColor}
        />

        {/* Mouth line underneath */}
        <path
          d={mouthPath}
          stroke={darkFeatherColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          style={{ transition: "d 450ms var(--ease)" }}
        />

        {/* Signature Scarf: Warm terracotta/amber with soft rounded folds */}
        <g>
          {/* Main scarf loop around neck */}
          <path
            d="M 33 60 C 33 56, 87 56, 87 60 C 89 68, 86 73, 60 74 C 34 73, 31 68, 33 60 Z"
            fill={scarfColor}
          />
          {/* Scarf fold shadow/ribbing */}
          <path
            d="M 36 67 Q 60 72 84 67"
            stroke={scarfAccent}
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Hanging scarf tail with rounded fringe */}
          <path
            d="M 64 68 C 64 68, 65 86, 68 88 C 73 89, 77 86, 76 68 Z"
            fill={scarfColor}
          />
          <path
            d="M 67 87 L 67 89 M 70 87 L 70 89 M 73 87 L 73 89"
            stroke={scarfAccent}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
};

export default OwlMascot;
