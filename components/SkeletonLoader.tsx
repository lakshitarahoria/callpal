"use client";

import { motion } from "framer-motion";

interface SkeletonProps {
  className?: string;
  lines?: number;
}

export function SkeletonLine({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-lg shimmer ${className}`}
      style={{ height: 14, background: "rgba(255,255,255,0.06)" }}
    />
  );
}

export function SkeletonCard({ lines = 3 }: SkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full shimmer"
          style={{ background: "rgba(255,255,255,0.06)" }}
        />
        <div className="flex-1 space-y-2">
          <SkeletonLine className="w-1/2" />
          <SkeletonLine className="w-1/3" />
        </div>
      </div>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine
          key={i}
          className={i === lines - 1 ? "w-2/3" : "w-full"}
        />
      ))}
    </motion.div>
  );
}

export function SkeletonIntent() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      {["Who", "What", "Goal"].map((label) => (
        <div
          key={label}
          className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-16 h-4 rounded shimmer"
              style={{ background: "rgba(45,212,191,0.15)" }}
            />
          </div>
          <SkeletonLine className="w-full" />
          <SkeletonLine className="w-3/4 mt-2" />
        </div>
      ))}
    </motion.div>
  );
}
