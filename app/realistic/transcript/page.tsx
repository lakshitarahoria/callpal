"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Zap, RotateCcw, Home, Clock, MessageSquare } from "lucide-react";
import TranscriptViewer from "@/components/transcript-viewer";
import GlassCard from "@/components/GlassCard";
import { transcriptStorage } from "@/lib/storage";
import type { SavedTranscript } from "@/lib/types";

const ACCENT = "#f59e0b";

function formatDuration(ms?: number) {
  if (!ms) return "—";
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function formatDate(ts?: number) {
  if (!ts) return "—";
  return new Date(ts).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function RealisticTranscriptPage() {
  const router = useRouter();
  const [saved, setSaved] = useState<SavedTranscript | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const last = transcriptStorage.getLast();
    if (!last || last.mode !== "realistic") {
      router.replace("/realistic/input");
      return;
    }
    setSaved(last);
  }, [router]);

  if (!mounted || !saved) return null;

  const { lines, metadata } = saved;
  const userLines = lines.filter((l) => l.speaker === "user").length;
  const aiLines = lines.filter((l) => l.speaker === "ai").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-full px-4 pt-6 pb-4 max-w-2xl mx-auto"
    >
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
            Call Transcript
          </h1>
          <p className="text-xs text-slate-500">Realistic Mode · Review your performance</p>
        </div>
      </div>

      <div
        className="h-px mb-5"
        style={{ background: `linear-gradient(90deg, ${ACCENT}40, transparent)` }}
      />

      {/* Metadata */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        {[
          { icon: Clock, label: "Duration", value: formatDuration(metadata.duration) },
          { icon: MessageSquare, label: "Exchanges", value: `${lines.length}` },
          { icon: Clock, label: "Date", value: formatDate(metadata.startTime) },
        ].map(({ icon: Icon, label, value }) => (
          <GlassCard key={label} className="p-3 text-center">
            <Icon size={14} className="mx-auto mb-1" style={{ color: ACCENT }} />
            <div className="text-xs font-bold text-white">{value}</div>
            <div className="text-[10px] text-slate-600 mt-0.5">{label}</div>
          </GlassCard>
        ))}
      </div>

      {/* Transcript */}
      <GlassCard className="p-4 mb-5" style={{ maxHeight: "60vh", overflowY: "auto" }}>
        <div className="flex items-center gap-2 mb-4">
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: ACCENT }}
          />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Full Transcript
          </span>
          <span className="text-[10px] text-slate-600 ml-auto">
            {aiLines} agent · {userLines} you
          </span>
        </div>
        <TranscriptViewer lines={lines} isStreaming={false} accentColor={ACCENT} />
      </GlassCard>

      {/* Actions */}
      <div className="space-y-2">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/realistic/input")}
          className="w-full py-4 rounded-2xl font-bold text-[#0f1117] flex items-center justify-center gap-2"
          style={{
            background: `linear-gradient(135deg, ${ACCENT}, #d97706)`,
            boxShadow: `0 6px 24px rgba(245,158,11,0.25)`,
            fontFamily: "var(--font-sora)",
          }}
        >
          <RotateCcw size={16} />
          New Realistic Call
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push("/")}
          className="w-full py-3 rounded-2xl border border-white/10 bg-white/5 text-slate-300 text-sm font-medium flex items-center justify-center gap-2"
        >
          <Home size={15} />
          Home
        </motion.button>
      </div>
    </motion.div>
  );
}
