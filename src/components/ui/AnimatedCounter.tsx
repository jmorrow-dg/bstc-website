"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  suffix: string;
  label: string;
  duration?: number;
}

export default function AnimatedCounter({
  value,
  suffix,
  label,
  duration = 2,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const prefersReducedMotion = useReducedMotion();
  const [count, setCount] = useState(value);

  useEffect(() => {
    if (!isInView || prefersReducedMotion || value <= 0) {
      setCount(value);
      return;
    }

    let start = 0;
    const end = value;
    const increment = Math.max(1, Math.floor(end / 60));
    const stepTime = (duration * 1000) / end;

    setCount(0);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime * increment);

    return () => clearInterval(timer);
  }, [isInView, prefersReducedMotion, value, duration]);

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      animate={isInView || prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
      className="text-center"
    >
      <div className="text-3xl md:text-4xl font-display font-bold text-brand-white">
        {prefersReducedMotion || isInView ? count.toLocaleString() : value.toLocaleString()}
        <span className="text-brand-red">{suffix}</span>
      </div>
      <div className="text-sm text-brand-grey mt-1">{label}</div>
    </motion.div>
  );
}
