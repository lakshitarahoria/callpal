"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Clock, List, Save, Home, RefreshCcw } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { useCallStore } from "@/store/callStore";

const OUTCOME_CONFIG = {
  success: {
    icon: "✅",
    label: "Call Successful",
    color: "#22c55e",
    bg: "rgba(34,197,94,0.1)",
    border: "rgba(34,197,94,0.25)",
  },
  "follow-up": {
    icon: "🔄",
    label: "Follow-Up Required",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
    border: "rgba(245,158,11,0.25)",
  },
  failed: {
    icon: "❌",
    label: "Call Unsuccessful",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.25)",
  },
};

function launchConfetti() {
  if (typeof window === "undefined") return;
  import("canvas-confetti").then((m) => {
    const confetti = m.default;
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ["#2dd4bf", "#a855f7", "#ffffff"] });
    setTimeout(() => confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 }, colors: ["#2dd4bf", "#14b8a6"] }), 300);
  });
}

export default function SummaryPage() {
  const router = useRouter();
  const { callSummary, selectedAgent, extractedIntent, resetCall } = useCallStore();
  const [saved, setSaved] = useState(false);
  const confettiFired = useRef(false);

  const summary = callSummary ?? {
    outcome: "success" as const,
    keyDetails: [
      "Appointment rescheduled to Tuesday at 2:00pm",
      "Confirmation number: RX-2847",
      "Receptionist confirmed the change",
    ],
    actionItems: ["Add appointment to calendar", "Arrive 10 minutes early", "Bring insurance card"],
    duration: "2:34",
  };

  const outcomeConfig = OUTCOME_CONFIG[summary.outcome];

  useEffect(() => {
    if (summary.outcome === "success" && !confettiFired.current) {
      confettiFired.current = true;
      setTimeout(launchConfetti, 500);
    }
  }, [summary.outcome]);

  const handleSave = () => {
    setSaved(true);
    if (!saved) setTimeout(launchConfetti, 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="min-h-full px-4 pt-6 pb-4"
    >
      {/* Header */}
      <div className="mb-6">
        <h1
          className="text-xl font-bold text-white"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          Call Summary
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {selectedAgent?.name ?? "Agent"} · {extractedIntent?.who ?? "Recipient"} · {summary.duration}
        </p>
      </div>

      {/* Outcome card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-4"
      >
        <div
          className="rounded-2xl p-5 backdrop-blur-xl border"
          style={{ background: outcomeConfig.bg, borderColor: outcomeConfig.border }}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">{outcomeConfig.icon}</span>
            <div>
              <h2
                className="text-base font-bold"
                style={{ color: outcomeConfig.color, fontFamily: "var(--font-sora)" }}
              >
                {outcomeConfig.label}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {summary.outcome === "success"
                  ? "Your agent completed the task successfully."
                  : summary.outcome === "follow-up"
                  ? "A follow-up action may be needed."
                  : "The call could not be completed."}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Key details */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-4"
      >
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={14} className="text-[#2dd4bf]" />
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Key Details
            </h3>
          </div>
          <div className="space-y-2">
            {summary.keyDetails.map((detail, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex gap-2 items-start"
              >
                <CheckCircle2 size={14} className="text-[#2dd4bf] mt-0.5 shrink-0" />
                <span className="text-sm text-slate-200">{detail}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Action items */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6"
      >
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <List size={14} className="text-[#a855f7]" />
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Action Items
            </h3>
          </div>
          <div className="space-y-2">
            {summary.actionItems.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                className="flex gap-3 items-center"
              >
                <div className="w-4 h-4 rounded border border-[#a855f7]/40 bg-[#a855f7]/10 shrink-0" />
                <span className="text-sm text-slate-300">{item}</span>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Actions */}
      <div className="space-y-2">
        <AnimatePresence mode="wait">
          {!saved ? (
            <motion.button
              key="save"
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              className="w-full py-4 rounded-2xl font-bold text-[#0f1117] flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #2dd4bf, #14b8a6)",
                boxShadow: "0 8px 32px rgba(45,212,191,0.25)",
                fontFamily: "var(--font-sora)",
              }}
            >
              <Save size={18} />
              Save to History
            </motion.button>
          ) : (
            <motion.div
              key="saved"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 bg-[#22c55e]/10 border border-[#22c55e]/25 text-[#22c55e]"
              style={{ fontFamily: "var(--font-sora)" }}
            >
              <CheckCircle2 size={18} />
              Saved to History!
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-2 gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { resetCall(); router.push("/"); }}
            className="py-3 rounded-xl border border-white/10 bg-white/5 text-slate-300 text-sm font-medium flex items-center justify-center gap-2"
          >
            <Home size={16} />
            Home
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => { resetCall(); router.push("/"); }}
            className="py-3 rounded-xl border border-white/10 bg-white/5 text-slate-300 text-sm font-medium flex items-center justify-center gap-2"
          >
            <RefreshCcw size={16} />
            New Call
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
