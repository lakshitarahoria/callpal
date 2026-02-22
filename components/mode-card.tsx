"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface ModeCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
  accentColor: string; // hex
  selected?: boolean;
  onClick: () => void;
}

export default function ModeCard({
  title,
  description,
  icon: Icon,
  badge,
  accentColor,
  selected,
  onClick,
}: ModeCardProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={onClick}
      className="w-full text-left relative rounded-2xl p-5 border backdrop-blur-xl overflow-hidden"
      style={{
        background: selected
          ? `${accentColor}0f`
          : "rgba(255,255,255,0.04)",
        borderColor: selected ? `${accentColor}55` : "rgba(255,255,255,0.08)",
        boxShadow: selected
          ? `0 0 30px ${accentColor}18, 0 0 60px ${accentColor}08`
          : "none",
      }}
    >
      {/* Subtle gradient orb */}
      <div
        aria-hidden
        className="absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl opacity-30 pointer-events-none"
        style={{ background: accentColor }}
      />

      <div className="relative">
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
          style={{
            background: `${accentColor}1a`,
            border: `1px solid ${accentColor}28`,
          }}
        >
          <Icon size={24} style={{ color: accentColor }} />
        </div>

        {/* Badge */}
        {badge && (
          <span
            className="absolute top-0 right-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            style={{
              background: `${accentColor}18`,
              color: accentColor,
              border: `1px solid ${accentColor}28`,
            }}
          >
            {badge}
          </span>
        )}

        <h2
          className="text-lg font-bold text-white mb-2"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          {title}
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">{description}</p>

        {/* Arrow indicator */}
        <div className="flex items-center gap-1.5 mt-4">
          <span className="text-xs font-semibold" style={{ color: accentColor }}>
            {selected ? "Selected" : "Start practicing"}
          </span>
          <motion.span
            animate={{ x: selected ? 0 : [0, 4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            style={{ color: accentColor }}
            className="text-sm"
          >
            →
          </motion.span>
        </div>
      </div>
    </motion.button>
  );
}
