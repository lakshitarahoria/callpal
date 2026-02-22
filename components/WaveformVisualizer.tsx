"use client";

import { motion } from "framer-motion";

interface WaveformVisualizerProps {
  isPlaying?: boolean;
  color?: string;
  barCount?: number;
}

export default function WaveformVisualizer({
  isPlaying = false,
  color = "#2dd4bf",
  barCount = 32,
}: WaveformVisualizerProps) {
  const bars = Array.from({ length: barCount }, (_, i) => {
    const center = barCount / 2;
    const dist = Math.abs(i - center) / center;
    const baseHeight = 6 + (1 - dist) * 20;
    return baseHeight;
  });

  return (
    <div className="flex items-center justify-center gap-[3px]" style={{ height: 48 }}>
      {bars.map((baseH, i) => {
        const delay = (i / barCount) * 0.8;
        return (
          <motion.div
            key={i}
            className="rounded-full"
            style={{
              width: 3,
              backgroundColor: color,
              originY: 0.5,
            }}
            animate={
              isPlaying
                ? {
                    height: [
                      baseH,
                      baseH * (0.8 + Math.random() * 1.2),
                      baseH * (1.2 + Math.random() * 0.8),
                      baseH,
                    ],
                    opacity: [0.5, 1, 0.85, 0.5],
                  }
                : {
                    height: 4,
                    opacity: 0.3,
                  }
            }
            transition={{
              duration: 0.6,
              delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      })}
    </div>
  );
}
