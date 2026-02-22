"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronDown, CheckCircle2, Circle } from "lucide-react";

const ACCENT = "#2dd4bf";

interface GuidePanelProps {
  guide: string;
  transcriptCount?: number;
  defaultOpen?: boolean;
}

function parseSteps(guide: string): string[] {
  // Try to extract numbered list items, then bullet points, then split by newlines
  const numbered = guide.match(/^\s*\d+[.)]\s*.+/gm);
  if (numbered && numbered.length >= 2) {
    return numbered.map((s) => s.replace(/^\s*\d+[.)]\s*/, "").trim());
  }
  const bulleted = guide.match(/^\s*[-*•]\s*.+/gm);
  if (bulleted && bulleted.length >= 2) {
    return bulleted.map((s) => s.replace(/^\s*[-*•]\s*/, "").trim());
  }
  // Fallback: treat whole guide as a single block
  return [];
}

export default function GuidePanel({
  guide,
  transcriptCount = 0,
  defaultOpen = true,
}: GuidePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const steps = parseSteps(guide);

  // Highlight the current step based on transcript progress (~2 lines per step)
  const currentStep = Math.min(
    Math.floor(transcriptCount / 2),
    steps.length - 1
  );

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "rgba(45,212,191,0.04)",
        borderColor: "rgba(45,212,191,0.18)",
      }}
    >
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
        aria-expanded={open}
      >
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "rgba(45,212,191,0.12)" }}
        >
          <BookOpen size={15} style={{ color: ACCENT }} />
        </div>
        <div className="flex-1">
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: ACCENT }}
          >
            Call Guide
          </span>
          {steps.length > 0 && (
            <p className="text-[10px] text-slate-500 mt-0.5">
              Step {Math.min(currentStep + 1, steps.length)} of {steps.length}
            </p>
          )}
        </div>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          style={{ color: ACCENT }}
          className="shrink-0"
        >
          <ChevronDown size={16} />
        </motion.div>
      </button>

      {/* Content */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div
              className="px-4 pb-4 border-t"
              style={{ borderColor: "rgba(45,212,191,0.1)" }}
            >
              {steps.length > 0 ? (
                // Structured step list
                <div className="pt-3 space-y-2">
                  {steps.map((step, i) => {
                    const done = i < currentStep;
                    const active = i === currentStep;
                    return (
                      <motion.div
                        key={i}
                        animate={active ? { x: [0, 2, 0] } : {}}
                        transition={{ duration: 1.5, repeat: active ? Infinity : 0 }}
                        className="flex gap-2.5 items-start"
                      >
                        <div className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 size={14} style={{ color: ACCENT }} />
                          ) : active ? (
                            <motion.div
                              animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                              transition={{ duration: 1.2, repeat: Infinity }}
                            >
                              <Circle size={14} style={{ color: ACCENT }} />
                            </motion.div>
                          ) : (
                            <Circle size={14} className="text-slate-700" />
                          )}
                        </div>
                        <p
                          className="text-sm leading-relaxed"
                          style={{
                            color: done
                              ? "rgba(148,163,184,0.4)"
                              : active
                              ? "#e2e8f0"
                              : "rgba(148,163,184,0.6)",
                            fontWeight: active ? 500 : 400,
                          }}
                        >
                          {step}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                // Free-form guide text
                <p className="pt-3 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {guide}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
