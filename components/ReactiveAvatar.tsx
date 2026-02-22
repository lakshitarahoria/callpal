"use client";

import { motion, useAnimation } from "framer-motion";
import { useEffect, useState } from "react";

interface ReactiveAvatarProps {
  agentAvatar?: string;
  isActive?: boolean;
  isSpeaking?: boolean;
  size?: number;
}

export default function ReactiveAvatar({
  agentAvatar = "✨",
  isActive = false,
  isSpeaking = false,
  size = 180,
}: ReactiveAvatarProps) {
  const [audioLevel, setAudioLevel] = useState(0);

  // Simulate audio reactivity
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setAudioLevel(isSpeaking ? 0.4 + Math.random() * 0.6 : Math.random() * 0.2);
    }, 120);
    return () => clearInterval(interval);
  }, [isActive, isSpeaking]);

  const ringConfigs = [
    { baseR: size * 0.28, delay: 0, color: "#2dd4bf", opacity: 0.35 },
    { baseR: size * 0.38, delay: 0.15, color: "#2dd4bf", opacity: 0.2 },
    { baseR: size * 0.48, delay: 0.3, color: "#a855f7", opacity: 0.12 },
    { baseR: size * 0.58, delay: 0.45, color: "#a855f7", opacity: 0.06 },
  ];

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* SVG reactive rings */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0"
      >
        {ringConfigs.map((ring, i) => {
          const reactiveR = ring.baseR + audioLevel * size * 0.12;
          return (
            <motion.circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={reactiveR}
              fill="none"
              stroke={ring.color}
              strokeWidth={1.5 - i * 0.3}
              animate={{
                r: isActive
                  ? [
                      reactiveR,
                      reactiveR + audioLevel * size * 0.05,
                      reactiveR,
                    ]
                  : [ring.baseR, ring.baseR + size * 0.015, ring.baseR],
                opacity: isActive
                  ? [ring.opacity, ring.opacity * 1.6, ring.opacity]
                  : [ring.opacity * 0.5, ring.opacity * 0.8, ring.opacity * 0.5],
              }}
              transition={{
                duration: isActive ? 0.25 + audioLevel * 0.1 : 2.5,
                delay: ring.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          );
        })}

        {/* Glow base circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={size * 0.22}
          animate={{
            fill: isActive
              ? isSpeaking
                ? ["rgba(45,212,191,0.2)", "rgba(45,212,191,0.35)", "rgba(45,212,191,0.2)"]
                : ["rgba(168,85,247,0.15)", "rgba(168,85,247,0.25)", "rgba(168,85,247,0.15)"]
              : ["rgba(255,255,255,0.04)", "rgba(255,255,255,0.07)", "rgba(255,255,255,0.04)"],
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>

      {/* Avatar core */}
      <motion.div
        animate={{
          scale: isActive ? 1 + audioLevel * 0.12 : [1, 1.03, 1],
        }}
        transition={
          isActive
            ? { duration: 0.12 }
            : { duration: 3, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative z-10 flex items-center justify-center rounded-full"
        style={{
          width: size * 0.42,
          height: size * 0.42,
          background:
            "linear-gradient(135deg, rgba(45,212,191,0.15), rgba(168,85,247,0.15))",
          border: "1px solid rgba(255,255,255,0.15)",
          backdropFilter: "blur(12px)",
          boxShadow: isActive
            ? `0 0 ${20 + audioLevel * 40}px rgba(45,212,191,${0.2 + audioLevel * 0.3})`
            : "0 0 20px rgba(255,255,255,0.05)",
          fontSize: size * 0.22,
        }}
      >
        {agentAvatar}
      </motion.div>
    </div>
  );
}
