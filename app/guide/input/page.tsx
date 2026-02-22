"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Phone } from "lucide-react";
import { profileStorage, callStorage } from "@/lib/storage";

const ACCENT = "#2dd4bf";

const EXAMPLE_GUIDE = `Enterprise Upsell Call Guide

1. Warm greeting — introduce yourself by name, state you're from CloudTech support
2. Qualify the prospect — ask for company name and current plan
3. Uncover pain points — ask what's driving their interest in upgrading
4. Present the Enterprise value proposition — unlimited users, analytics, SSO, dedicated CSM
5. Address pricing objections — offer annual billing discount (saves ~16%)
6. Offer a 30-day free trial — no credit card required, full feature access
7. Set next steps — confirm trial activation, introduce account executive Sarah Chen
8. Close warmly — thank them and confirm all details`;

export default function GuideInputPage() {
  const router = useRouter();
  const [guide, setGuide] = useState("");
  const [mounted, setMounted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMounted(true);
    if (!profileStorage.get()) {
      router.replace("/profile");
      return;
    }
    const saved = callStorage.get();
    if (saved?.mode === "guide" && saved.guide) {
      setGuide(saved.guide);
    }
  }, [router]);

  const handleStart = () => {
    if (!guide.trim() || guide.trim().length < 20) {
      setError("Please enter a more detailed guide (at least 20 characters).");
      return;
    }
    setError("");
    callStorage.set({
      callId: "",
      mode: "guide",
      status: "idle",
      startTime: Date.now(),
      guide: guide.trim(),
    });
    router.push("/guide/call");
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
          style={{ background: "rgba(45,212,191,0.14)" }}
        >
          <BookOpen size={20} style={{ color: ACCENT }} />
        </div>
        <div>
          <h1
            className="text-lg font-bold text-white"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Guide Mode
          </h1>
          <p className="text-xs text-slate-500">Paste your call guide or script</p>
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
          background: "rgba(45,212,191,0.03)",
          borderColor: "rgba(45,212,191,0.18)",
        }}
      >
        <textarea
          value={guide}
          onChange={(e) => {
            setGuide(e.target.value);
            setError("");
          }}
          placeholder="Paste your call guide, numbered steps, sales script, or talking points…"
          rows={10}
          className="w-full bg-transparent text-sm text-slate-200 placeholder-slate-600 p-4 resize-none focus:outline-none leading-relaxed"
          aria-label="Call guide"
        />
        <div className="flex justify-between items-center px-4 py-2.5 border-t border-white/5">
          <span className="text-[11px] text-slate-600">{guide.length} chars</span>
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={() => setGuide(EXAMPLE_GUIDE)}
            className="text-[11px] font-medium px-3 py-1 rounded-lg"
            style={{ color: ACCENT, background: "rgba(45,212,191,0.08)" }}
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
        Numbered steps work best — the guide panel will highlight each step as the conversation progresses.
      </div>

      {/* Start button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -2 }}
        onClick={handleStart}
        className="w-full py-4 rounded-2xl font-bold text-base text-[#0f1117] flex items-center justify-center gap-2"
        style={{
          background: `linear-gradient(135deg, ${ACCENT}, #14b8a6)`,
          boxShadow: `0 8px 28px rgba(45,212,191,0.28)`,
          fontFamily: "var(--font-sora)",
        }}
      >
        <Phone size={18} />
        Start Practice Call
      </motion.button>
    </motion.div>
  );
}
