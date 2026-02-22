"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Phone, ChevronRight } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { useCallStore } from "@/store/callStore";
import { api } from "@/services/api";

function StatBar({
  label,
  value,
  color,
  leftLabel,
  rightLabel,
}: {
  label: string;
  value: number;
  color: string;
  leftLabel?: string;
  rightLabel?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-slate-400">{label}</span>
        <span className="text-xs font-mono" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${color}80, ${color})` }}
        />
      </div>
      {(leftLabel || rightLabel) && (
        <div className="flex justify-between text-[10px] text-slate-600">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}

export default function AgentBriefingPage() {
  const router = useRouter();
  const { selectedAgent, extractedIntent, setCallStatus, setCallId } = useCallStore();

  const agent = selectedAgent;

  const handleInitiateCall = async () => {
    if (!agent || !extractedIntent) return;
    setCallStatus("initiating");
    const res = await api.makeCall(agent.id, extractedIntent);
    setCallId(res.callId);
    setCallStatus("in-progress");
    router.push("/live-call");
  };

  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full px-4 text-center">
        <div className="text-4xl mb-4">🤖</div>
        <p className="text-slate-400 text-sm">No agent selected.</p>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push("/")}
          className="mt-4 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300"
        >
          Go Home
        </motion.button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="min-h-full px-4 pt-6 pb-4"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-7">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => router.back()}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-400"
        >
          <ArrowLeft size={18} />
        </motion.button>
        <div>
          <h1
            className="text-lg font-bold text-white"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Agent Briefing
          </h1>
          <p className="text-xs text-slate-500">Your agent is ready</p>
        </div>
      </div>

      {/* Agent personality profile */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="p-5 mb-4" glow="teal">
          <div className="flex items-center gap-4 mb-4">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
              style={{
                background: "linear-gradient(135deg, rgba(45,212,191,0.15), rgba(168,85,247,0.15))",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {agent.avatar}
            </motion.div>
            <div>
              <h2
                className="text-lg font-bold text-white"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                {agent.name}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#2dd4bf]/15 text-[#2dd4bf] font-medium">
                  {agent.type}
                </span>
                <span className="text-xs text-slate-500">Personality Profile</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-white/5">
            <StatBar
              label="Directness"
              value={agent.directness}
              color="#2dd4bf"
              leftLabel="Gentle"
              rightLabel="Direct"
            />
            <StatBar
              label="Formality"
              value={agent.tone}
              color="#a855f7"
              leftLabel="Casual"
              rightLabel="Formal"
            />
            <StatBar
              label="Speed"
              value={agent.speed}
              color="#f59e0b"
              leftLabel="Measured"
              rightLabel="Efficient"
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Call mission */}
      {extractedIntent && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-4"
        >
          <GlassCard className="p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Call Mission
            </h3>
            <div className="space-y-2">
              <div className="flex gap-2">
                <span className="text-xs text-slate-500 w-10 shrink-0">To:</span>
                <span className="text-xs text-white font-medium">{extractedIntent.who}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-xs text-slate-500 w-10 shrink-0">Goal:</span>
                <span className="text-xs text-slate-300">{extractedIntent.goal}</span>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Call strategy */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mb-6"
      >
        <GlassCard className="p-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Call Strategy
          </h3>
          <div className="space-y-2">
            {agent.callStrategy.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.07 }}
                className="flex gap-3 items-start"
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
                  style={{
                    background: "linear-gradient(135deg, rgba(45,212,191,0.2), rgba(45,212,191,0.05))",
                    color: "#2dd4bf",
                    border: "1px solid rgba(45,212,191,0.2)",
                  }}
                >
                  {i + 1}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{step}</p>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      </motion.div>

      {/* Confirm & Initiate */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -2 }}
        onClick={handleInitiateCall}
        className="w-full py-4 rounded-2xl font-bold text-base text-[#0f1117] flex items-center justify-center gap-3 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #2dd4bf, #0d9488)",
          boxShadow: "0 8px 32px rgba(45,212,191,0.35), 0 2px 8px rgba(45,212,191,0.2)",
          fontFamily: "var(--font-sora)",
        }}
      >
        <Phone size={20} />
        Confirm &amp; Initiate Call
        <ChevronRight size={18} className="ml-1" />
      </motion.button>
    </motion.div>
  );
}
