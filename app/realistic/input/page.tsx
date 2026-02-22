"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, Phone } from "lucide-react";
import { profileStorage, callStorage } from "@/lib/storage";

const ACCENT = "#f59e0b";

const EXAMPLE_SCENARIO = `You are a customer service representative at TechCorp. The caller is a long-time customer who has been overcharged for 3 months despite multiple calls. They are frustrated and demanding a full refund plus compensation.

Key details:
- Account: #887432
- Overcharge amount: $45/month × 3 = $135 total
- Customer has called 4 times with no resolution
- They want: full refund, written confirmation, and compensation

Goal: De-escalate the situation, process the refund, and retain the customer.`;

export default function RealisticInputPage() {
  const router = useRouter();
  const [scenario, setScenario] = useState("");
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
    // Guard: require profile
    if (!profileStorage.get()) {
      router.replace("/profile");
      return;
    }
    // Restore saved scenario
    const saved = callStorage.get();
    if (saved?.mode === "realistic" && saved.scenario) {
      setScenario(saved.scenario);
    }
  }, [router]);

  const handleStart = () => {
    if (!scenario.trim() || scenario.trim().length < 20) {
      setError("Please enter a more detailed scenario (at least 20 characters).");
      return;
    }
    setError("");
    callStorage.set({
      callId: "",
      mode: "realistic",
      status: "idle",
      startTime: Date.now(),
      scenario: scenario.trim(),
    });
    router.push("/realistic/call");
  };

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-full px-4 pt-6 pb-4 max-w-xl mx-auto"
    >
      {/* Back */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => router.push("/")}
        className="flex items-center gap-2 text-slate-500 mb-6 text-sm"
      >
        <ArrowLeft size={16} />
        Back
      </motion.button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "rgba(245,158,11,0.14)" }}
        >
          <Zap size={20} style={{ color: ACCENT }} />
        </div>
        <div>
          <h1
            className="text-lg font-bold text-white"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Realistic Mode
          </h1>
          <p className="text-xs text-slate-500">Paste your call scenario</p>
        </div>
      </div>

      {/* Accent divider */}
      <div
        className="h-px mb-6"
        style={{ background: `linear-gradient(90deg, ${ACCENT}40, transparent)` }}
      />

      {/* Textarea */}
      <div
        className="rounded-2xl border overflow-hidden mb-4"
        style={{
          background: "rgba(245,158,11,0.03)",
          borderColor: "rgba(245,158,11,0.18)",
        }}
      >
        <textarea
          value={scenario}
          onChange={(e) => {
            setScenario(e.target.value);
            setError("");
          }}
          placeholder="Describe the call scenario, context, key details, and what the agent should accomplish…"
          rows={10}
          className="w-full bg-transparent text-sm text-slate-200 placeholder-slate-600 p-4 resize-none focus:outline-none leading-relaxed"
          aria-label="Scenario text"
        />
        <div className="flex justify-between items-center px-4 py-2.5 border-t border-white/5">
          <span className="text-[11px] text-slate-600">{scenario.length} chars</span>
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => setScenario(EXAMPLE_SCENARIO)}
            className="text-[11px] font-medium px-3 py-1 rounded-lg"
            style={{ color: ACCENT, background: "rgba(245,158,11,0.08)" }}
          >
            Load example
          </motion.button>
        </div>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-red-400 mb-3"
        >
          {error}
        </motion.p>
      )}

      {/* Tips */}
      <div
        className="rounded-xl px-4 py-3 mb-5 text-xs text-slate-500 leading-relaxed"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
      >
        <span className="font-semibold text-slate-400">Tips: </span>
        Include the caller's mood, their core complaint, what they want, and what you need to accomplish.
      </div>

      {/* Start button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -2 }}
        onClick={handleStart}
        className="w-full py-4 rounded-2xl font-bold text-base text-[#0f1117] flex items-center justify-center gap-2"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}, #d97706)`,
          boxShadow: `0 8px 28px rgba(245,158,11,0.3)`,
          fontFamily: "var(--font-sora)",
        }}
      >
        <Phone size={18} />
        Start Practice Call
      </motion.button>
    </motion.div>
  );
}
