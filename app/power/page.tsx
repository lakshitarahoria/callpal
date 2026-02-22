"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { History, Settings, ChevronRight } from "lucide-react";
import { appModeStorage, profileStorage } from "@/lib/storage";

// ── Types ─────────────────────────────────────────────────────────────────────

type Door = "doctor" | "bank" | "pharmacy" | "insurance" | "utility";
type Stage = "idle" | "calling" | "done";

interface ScenarioLine {
  speaker: "agent" | "recipient";
  text: string;
}

interface RecentCall {
  id: string;
  door: string;
  recipient: string;
  outcome: string;
  summary: string;
  date: string;
}

const PILLS: { id: Door; emoji: string; label: string; context: string }[] = [
  { id: "doctor", emoji: "🩺", label: "Doctor", context: "Call the doctor's office to " },
  { id: "bank", emoji: "🏦", label: "Bank", context: "Call the bank to " },
  { id: "pharmacy", emoji: "💊", label: "Pharmacy", context: "Call the pharmacy to " },
  { id: "insurance", emoji: "🛡️", label: "Insurance", context: "Call insurance to " },
  { id: "utility", emoji: "⚡", label: "Utility", context: "Call the utility company to " },
];

const DOOR_ICONS: Record<string, string> = {
  doctor: "🩺",
  bank: "🏦",
  pharmacy: "💊",
  insurance: "🛡️",
  utility: "⚡",
};

// ── Settings sheet ────────────────────────────────────────────────────────────

function SettingsSheet({
  open,
  onClose,
  onSwitch,
}: {
  open: boolean;
  onClose: () => void;
  onSwitch: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 z-40"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-3xl px-6 py-8 shadow-2xl"
          >
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-6" />
            <h2 className="text-base font-semibold text-gray-800 mb-1">Settings</h2>
            <p className="text-sm text-gray-500 mb-6">Currently in Quick &amp; Simple mode</p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onSwitch}
              className="w-full py-4 rounded-2xl border-2 text-sm font-semibold flex items-center justify-center gap-2 mb-4"
              style={{ borderColor: "#7C3AED", color: "#7C3AED", background: "rgba(124,58,237,0.05)" }}
            >
              <span>🌿</span> Switch to Calm &amp; Guided
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={onClose} className="w-full py-3 text-sm text-gray-400">
              Cancel
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function PowerPage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [activeDoor, setActiveDoor] = useState<Door | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [statusText, setStatusText] = useState("");
  const [lines, setLines] = useState<ScenarioLine[]>([]);
  const [recentCalls, setRecentCalls] = useState<RecentCall[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Guards & data ─────────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const mode = localStorage.getItem("callpal_app_mode");
      if (!mode) { router.replace("/"); return; }
      if (mode === "calm") { router.replace("/calm"); return; }
    } catch { /* ignore */ }

    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => { if (d.recentCalls) setRecentCalls(d.recentCalls); })
      .catch(() => {});
  }, [router]);

  // ── Pill tap ──────────────────────────────────────────────────────────────
  const handlePill = (pill: (typeof PILLS)[number]) => {
    setActiveDoor(pill.id);
    setInput(pill.context);
    inputRef.current?.focus();
  };

  // ── Go ────────────────────────────────────────────────────────────────────
  const handleGo = async () => {
    if (!input.trim()) return;
    const door = activeDoor ?? "doctor";

    setStage("calling");
    setStatusText("Calling now...");
    setLines([]);

    // Fire both requests in parallel (best-effort)
    Promise.all([
      fetch("/api/extract-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      }),
      fetch("/api/make-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: input, mode: "power" }),
      }),
    ]).catch(() => {});

    // Fetch transcript
    await new Promise((r) => setTimeout(r, 800));
    try {
      const res = await fetch(`/api/scenarios?mode=power&door=${door}`);
      const data = await res.json();
      setLines(data.lines ?? []);
    } catch { /* ignore */ }

    setStatusText("Done.");
    setStage("done");
  };

  // ── Settings switch ───────────────────────────────────────────────────────
  const handleSwitch = () => {
    appModeStorage.set("calm");
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "calm" }),
    }).catch(() => {});
    router.push("/calm");
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-32">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-8 pb-6">
        <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">CallPal</p>
        <button
          onClick={() => setShowHistory((s) => !s)}
          aria-label="History"
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <History size={18} className="text-gray-500" />
        </button>
      </div>

      {/* Input + Go */}
      <div className="px-5">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What do you need done?"
            onKeyDown={(e) => { if (e.key === "Enter") handleGo(); }}
            className="flex-1 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 rounded-xl border-2 transition-all focus:outline-none"
            style={{
              borderColor: input ? "#3B82F6" : "#E5E7EB",
              background: "#FAFAFA",
            }}
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleGo}
            disabled={!input.trim() || stage === "calling"}
            className="px-5 py-3 rounded-xl text-sm font-bold text-white disabled:opacity-40"
            style={{ background: "#3B82F6" }}
          >
            Go
          </motion.button>
        </div>

        {/* Pill row */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {PILLS.map((pill) => (
            <motion.button
              key={pill.id}
              whileTap={{ scale: 0.93 }}
              onClick={() => handlePill(pill)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all shrink-0"
              style={{
                background: activeDoor === pill.id ? "rgba(59,130,246,0.08)" : "#F9FAFB",
                borderColor: activeDoor === pill.id ? "#3B82F6" : "#E5E7EB",
                color: activeDoor === pill.id ? "#3B82F6" : "#6B7280",
              }}
            >
              <span>{pill.emoji}</span>
              {pill.label}
            </motion.button>
          ))}
        </div>

        {/* Status bar */}
        <AnimatePresence>
          {stage !== "idle" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 overflow-hidden"
            >
              <div
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border"
                style={{
                  background: stage === "done" ? "rgba(34,197,94,0.06)" : "rgba(59,130,246,0.06)",
                  borderColor: stage === "done" ? "rgba(34,197,94,0.2)" : "rgba(59,130,246,0.2)",
                }}
              >
                {stage === "calling" ? (
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-blue-400"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="text-green-500 text-sm">✓</span>
                )}
                <span className="text-xs font-semibold" style={{ color: stage === "done" ? "#16A34A" : "#3B82F6" }}>
                  {statusText}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Compact transcript */}
        {lines.length > 0 && (
          <div className="mt-4 border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            {lines.map((line, i) => (
              <div
                key={i}
                className={`px-3 py-2.5 text-xs leading-relaxed border-b border-gray-50 last:border-0 ${
                  line.speaker === "agent" ? "bg-white" : "bg-gray-50"
                }`}
              >
                <span className="font-semibold mr-1.5 text-[10px] uppercase tracking-wider"
                  style={{ color: line.speaker === "agent" ? "#3B82F6" : "#9CA3AF" }}>
                  {line.speaker === "agent" ? "Agent" : "Them"}
                </span>
                <span className="text-gray-700">{line.text}</span>
              </div>
            ))}
          </div>
        )}

        {/* Reset */}
        {stage === "done" && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { setStage("idle"); setInput(""); setActiveDoor(null); setLines([]); }}
            className="mt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            + New call
          </motion.button>
        )}
      </div>

      {/* Recent calls */}
      <AnimatePresence>
        {(showHistory || stage === "idle") && recentCalls.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-5 mt-8"
          >
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Recent
            </p>
            <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
              {recentCalls.slice(0, 3).map((call, i) => (
                <div
                  key={call.id}
                  className={`flex items-center gap-3 px-3 py-3 text-sm ${
                    i < 2 ? "border-b border-gray-50" : ""
                  }`}
                >
                  <span className="text-base shrink-0">{DOOR_ICONS[call.door] ?? "📞"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-700 truncate">{call.recipient}</p>
                    <p className="text-[11px] text-gray-400 truncate">{call.summary}</p>
                  </div>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      background: call.outcome === "success" ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)",
                      color: call.outcome === "success" ? "#16A34A" : "#D97706",
                    }}
                  >
                    {call.outcome === "success" ? "Done" : "Follow-up"}
                  </span>
                  <ChevronRight size={13} className="text-gray-300 shrink-0" />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings */}
      <div className="px-5 mt-8 flex justify-end">
        <button
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          <Settings size={14} />
          Settings
        </button>
      </div>

      <SettingsSheet
        open={showSettings}
        onClose={() => setShowSettings(false)}
        onSwitch={handleSwitch}
      />
    </div>
  );
}
