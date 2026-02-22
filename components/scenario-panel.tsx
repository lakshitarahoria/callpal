"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ChevronDown } from "lucide-react";

const ACCENT = "#f59e0b";

interface ScenarioPanelProps {
  scenario: string;
  defaultOpen?: boolean;
}

export default function ScenarioPanel({ scenario, defaultOpen = true }: ScenarioPanelProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{
        background: "rgba(245,158,11,0.05)",
        borderColor: "rgba(245,158,11,0.2)",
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
          style={{ background: "rgba(245,158,11,0.15)" }}
        >
          <AlertTriangle size={15} style={{ color: ACCENT }} />
        </div>
        <div className="flex-1 min-w-0">
          <span
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: ACCENT }}
          >
            Scenario
          </span>
          {!open && (
            <p className="text-xs text-slate-500 truncate mt-0.5">{scenario.slice(0, 60)}…</p>
          )}
        </div>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
          style={{ color: ACCENT }}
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
              className="px-4 pb-4 border-t text-sm text-slate-300 leading-relaxed whitespace-pre-wrap"
              style={{ borderColor: "rgba(245,158,11,0.12)" }}
            >
              <div className="pt-3">{scenario}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
