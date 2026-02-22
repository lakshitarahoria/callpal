"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TranscriptLine } from "@/lib/types";

interface TranscriptViewerProps {
  lines: TranscriptLine[];
  isStreaming?: boolean;
  accentColor?: string;
  emptyMessage?: string;
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function TranscriptViewer({
  lines,
  isStreaming = false,
  accentColor = "#2dd4bf",
  emptyMessage = "Connecting to call…",
}: TranscriptViewerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[160px] gap-3">
        {isStreaming && (
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{ background: accentColor }}
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        )}
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 overflow-y-auto max-h-full pr-1">
      <AnimatePresence initial={false}>
        {lines.map((line, i) => {
          const isAI = line.speaker === "ai";
          return (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: [0.25, 0.46, 0.45, 0.94],
                delay: i === lines.length - 1 ? 0 : 0,
              }}
              className={`flex flex-col gap-1 ${isAI ? "items-start" : "items-end"}`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: isAI ? accentColor : "rgba(255,255,255,0.35)" }}
                >
                  {isAI ? "Agent" : "You"}
                </span>
                <span className="text-[10px] text-slate-600">
                  {formatTime(line.timestamp)}
                </span>
              </div>
              <div
                className={`max-w-[88%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isAI
                    ? "rounded-tl-sm"
                    : "rounded-tr-sm"
                }`}
                style={
                  isAI
                    ? {
                        background: `${accentColor}0f`,
                        border: `1px solid ${accentColor}22`,
                        color: "#e2e8f0",
                      }
                    : {
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#94a3b8",
                      }
                }
              >
                {line.text}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Streaming indicator */}
      {isStreaming && lines.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-1.5 pl-1"
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: accentColor }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.18 }}
            />
          ))}
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
