import React, { useRef, useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";

const SMOOTH = 0.08;
const MAX_OFFSET = 50;

export default function ParallaxHero({ children, className = "" }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  const handleMove = useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const x = (e.clientX - centerX) / rect.width;
    const y = (e.clientY - centerY) / rect.height;
    target.current = {
      x: Math.max(-1, Math.min(1, x)) * MAX_OFFSET,
      y: Math.max(-1, Math.min(1, y)) * MAX_OFFSET,
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("mousemove", handleMove);
    return () => el.removeEventListener("mousemove", handleMove);
  }, [handleMove]);

  useEffect(() => {
    const tick = () => {
      setOffset((prev) => ({
        x: prev.x + (target.current.x - prev.x) * SMOOTH,
        y: prev.y + (target.current.y - prev.y) * SMOOTH,
      }));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => raf.current && cancelAnimationFrame(raf.current);
  }, []);

  return (
    <section
      ref={ref}
      className={`relative min-h-[92vh] flex flex-col justify-center items-center overflow-hidden ${className}`}
    >
      {/* Mouse-reactive gradient orbs - dark red */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="absolute w-[90vmax] h-[90vmax] rounded-full opacity-[0.18] blur-[100px] transition-none"
          style={{
            left: "50%",
            top: "50%",
            background: "radial-gradient(circle, rgba(185,28,28,0.6) 0%, transparent 65%)",
            transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
          }}
        />
        <div
          className="absolute w-[55vmax] h-[55vmax] rounded-full opacity-[0.1] blur-[70px] transition-none"
          style={{
            right: "5%",
            bottom: "15%",
            background: "radial-gradient(circle, rgba(185,28,28,0.5) 0%, transparent 60%)",
            transform: `translate(${-offset.x * 0.5}px, ${-offset.y * 0.5}px)`,
          }}
        />
        <div
          className="absolute w-[45vmax] h-[45vmax] rounded-full opacity-[0.08] blur-[60px] transition-none"
          style={{
            left: "10%",
            top: "25%",
            background: "radial-gradient(circle, rgba(127,29,29,0.6) 0%, transparent 60%)",
            transform: `translate(${offset.x * 0.4}px, ${offset.y * 0.4}px)`,
          }}
        />
      </div>

      {/* Logo with subtle parallax */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        style={{
          transform: `translate(${offset.x * 0.15}px, ${offset.y * 0.15}px)`,
        }}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <img
          src={logo}
          alt="Rapollo"
          className="w-40 md:w-52 lg:w-64 h-auto drop-shadow-2xl"
        />
        <span className="mt-4 font-display font-bold text-lg md:text-xl tracking-[0.35em] text-white/90 uppercase">
          Cebu's Hip-Hop Battle League
        </span>
      </motion.div>

      <div className="relative z-10 w-full max-w-2xl mx-auto px-6 mt-10 text-center">
        {children}
      </div>
    </section>
  );
}
