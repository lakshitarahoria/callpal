"use client";

import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  glow?: "teal" | "purple" | "none";
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
}

export default function GlassCard({
  children,
  glow = "none",
  className,
  interactive = false,
  onClick,
  ...rest
}: GlassCardProps) {
  const glowStyles = {
    teal: "shadow-[0_0_30px_rgba(45,212,191,0.2)] border-[#2dd4bf]/20",
    purple: "shadow-[0_0_30px_rgba(168,85,247,0.2)] border-[#a855f7]/20",
    none: "border-white/10",
  };

  return (
    <motion.div
      onClick={onClick}
      whileTap={interactive ? { scale: 0.97 } : undefined}
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={cn(
        "backdrop-blur-xl bg-white/5 border rounded-2xl",
        glowStyles[glow],
        interactive && "cursor-pointer",
        className
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
