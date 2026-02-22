"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, User, Target, Zap, Volume2 } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { SkeletonIntent } from "@/components/SkeletonLoader";
import WaveformVisualizer from "@/components/WaveformVisualizer";
import { useCallStore } from "@/store/callStore";
import { api } from "@/services/api";

const URGENCY_COLOR = { low: "#22c55e", medium: "#f59e0b", high: "#ef4444" } as const;

const INTENT_FIELDS = [
  { key: "who", label: "Who", icon: User, color: "#2dd4bf" },
  { key: "what", label: "What", icon: Target, color: "#a855f7" },
  { key: "goal", label: "Goal", icon: Zap, color: "#f59e0b" },
] as const;

export default function ConfirmIntentPage() {
  const router = useRouter();
  const {
    extractedIntent,
    isExtractingIntent,
    userInput,
    selectedAgent,
    setSelectedAgent,
    agents,
  } = useCallStore();

  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  // Auto-play TTS confirmation when intent is ready
  useEffect(() => {
    if (extractedIntent && !hasPlayed) {
      setHasPlayed(true);
      const text = `Okay, I'll call ${extractedIntent.who} to ${extractedIntent.what}.`;
      setTimeout(() => {
        setIsPlayingTTS(true);
        api.speak(text).finally(() => {
          setTimeout(() => setIsPlayingTTS(false), 2500);
        });
      }, 600);
    }
  }, [extractedIntent, hasPlayed]);

  const handleProceed = () => {
    if (!selectedAgent) setSelectedAgent(agents[0]);
    router.push("/agent-briefing");
  };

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
            Confirm Intent
          </h1>
          <p className="text-xs text-slate-500">Review what I understood</p>
        </div>
      </div>

      {/* Thinking / Loading state */}
      <AnimatePresence mode="wait">
        {isExtractingIntent ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* AI thinking indicator */}
            <GlassCard className="p-4 flex items-center gap-3" glow="purple">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 rounded-full border-2 border-[#a855f7] border-t-transparent"
              />
              <div>
                <div
                  className="text-sm font-semibold text-white"
                  style={{ fontFamily: "var(--font-sora)" }}
                >
                  Analyzing your request…
                </div>
                <div className="text-xs text-slate-500">Understanding your goals</div>
              </div>
              <div className="ml-auto flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#a855f7]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
            </GlassCard>
            <SkeletonIntent />
          </motion.div>
        ) : extractedIntent ? (
          <motion.div
            key="intent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            {/* Intent fields */}
            {INTENT_FIELDS.map(({ key, label, icon: Icon, color }, i) => (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center"
                      style={{ background: `${color}18` }}
                    >
                      <Icon size={13} style={{ color }} />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider" style={{ color }}>
                      {label}
                    </span>
                    {key === "who" && (
                      <span
                        className="ml-auto text-[10px] font-medium px-2 py-0.5 rounded-full"
                        style={{
                          background: `${URGENCY_COLOR[extractedIntent.urgency]}18`,
                          color: URGENCY_COLOR[extractedIntent.urgency],
                        }}
                      >
                        {extractedIntent.urgency} urgency
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{extractedIntent[key]}</p>
                </GlassCard>
              </motion.div>
            ))}

            {/* TTS Waveform confirmation */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <GlassCard
                className="p-4"
                glow={isPlayingTTS ? "teal" : "none"}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center bg-[#2dd4bf]/15">
                    <Volume2 size={13} className="text-[#2dd4bf]" />
                  </div>
                  <span className="text-xs font-semibold text-[#2dd4bf] uppercase tracking-wider">
                    Audio Confirmation
                  </span>
                  {isPlayingTTS && (
                    <span className="ml-auto text-[10px] text-slate-500 animate-pulse">
                      Playing…
                    </span>
                  )}
                </div>
                <WaveformVisualizer isPlaying={isPlayingTTS} color="#2dd4bf" barCount={28} />
                <p className="text-xs text-slate-500 text-center mt-2">
                  {isPlayingTTS
                    ? `"Okay, I'll call ${extractedIntent.who}…"`
                    : "Confirmation audio ready"}
                </p>
              </GlassCard>
            </motion.div>

            {/* Action buttons */}
            <div className="flex gap-3 mt-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => router.back()}
                className="flex-1 py-3.5 rounded-2xl border border-white/10 bg-white/5 text-slate-300 text-sm font-medium"
              >
                Edit
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleProceed}
                className="flex-1 py-3.5 rounded-2xl text-sm font-semibold text-[#0f1117] flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #2dd4bf, #14b8a6)" }}
              >
                Continue
                <ArrowRight size={16} />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="text-4xl mb-4">🤔</div>
            <p className="text-slate-400 text-sm">No request found. Go back and try again.</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/")}
              className="mt-4 px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-300"
            >
              Go Home
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
