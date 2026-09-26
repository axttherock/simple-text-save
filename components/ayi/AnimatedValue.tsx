"use client";

import { useEffect, useState, useRef } from "react";

interface AnimatedValueProps {
  value: string;
  duration?: number;
}

/**
 * Extracts a numeric portion and formatting prefix/suffix (e.g. "$", "%", ",")
 * to gently count up when figures update, reinforcing calm considered calculation.
 */
export default function AnimatedValue({ value, duration = 500 }: AnimatedValueProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevNumRef = useRef<number | null>(null);

  useEffect(() => {
    // Check if user prefers reduced motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      // Prop-to-display synchronization is intentional when animation is disabled.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplayValue(value);
      return;
    }

    // Try to parse numeric portion
    const match = value.match(/([\D]*)([0-9.,]+)([\D]*)/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const prefix = match[1] ?? "";
    const numStr = match[2].replace(/,/g, "");
    const suffix = match[3] ?? "";
    const targetNum = parseFloat(numStr);

    if (isNaN(targetNum)) {
      setDisplayValue(value);
      return;
    }

    const startNum = prevNumRef.current ?? Math.max(0, targetNum * 0.7);
    prevNumRef.current = targetNum;

    if (Math.abs(targetNum - startNum) < 0.001) {
      setDisplayValue(value);
      return;
    }

    const startTime = performance.now();
    let frameId: number;

    const hasDecimals = numStr.includes(".");
    const decimalPlaces = hasDecimals ? (numStr.split(".")[1]?.length ?? 2) : 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Gentle ease-out curve (cubic)
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = startNum + (targetNum - startNum) * ease;

      const formattedNum = hasDecimals
        ? current.toLocaleString("en-US", {
            minimumFractionDigits: decimalPlaces,
            maximumFractionDigits: decimalPlaces,
          })
        : Math.round(current).toLocaleString("en-US");

      setDisplayValue(`${prefix}${formattedNum}${suffix}`);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <span>{displayValue}</span>;
}
