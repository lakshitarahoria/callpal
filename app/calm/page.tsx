"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Settings } from "lucide-react";
import { appModeStorage, profileStorage } from "@/lib/storage";

// ── Types ─────────────────────────────────────────────────────────────────────

type Door = "doctor" | "bank" | "pharmacy" | "insurance" | "utility";
type Stage = "idle" | "input" | "loading-intent" | "loading-call" | "done" | "transcript";

interface ScenarioLine {
  speaker: "agent" | "recipient";
  text: string;
}

const DOORS: { id: Door; emoji: string; label: string }[] = [
  { id: "doctor", emoji: "🩺", label: "Doctor" },
  { id: "bank", emoji: "🏦", label: "Bank" },
  { id: "pharmacy", emoji: "💊", label: "Pharmacy" },
  { id: "insurance", emoji: "🛡️", label: "Insurance" },
  { id: "utility", emoji: "⚡", label: "Utility / Bills" },
];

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
            <p className="text-sm text-gray-500 mb-6">Currently in Calm &amp; Guided mode</p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onSwitch}
              className="w-full py-4 rounded-2xl border-2 border-gray-200 text-sm font-semibold text-gray-700 flex items-center justify-center gap-2 mb-4"
            >
              <span>⚡</span> Switch to Quick &amp; Simple
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={onClose}
              className="w-full py-3 text-sm text-gray-400"
            >
              Cancel
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function CalmPage() {
  const router = useRouter();
  const [name, setName] = useState("there");
  const [selectedDoor, setSelectedDoor] = useState<Door | null>(null);
  const [userText, setUserText] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [transcriptLines, setTranscriptLines] = useState<ScenarioLine[]>([]);
  const [visibleLines, setVisibleLines] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // ── Guards & profile ──────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const mode = localStorage.getItem("callpal_app_mode");
      if (!mode) { router.replace("/"); return; }
      if (mode === "power") { router.replace("/power"); return; }
    } catch { /* ignore */ }

    // Fetch name
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => { if (d.name) setName(d.name); })
      .catch(() => {
        const saved = profileStorage.get();
        if (saved?.name) setName(saved.name);
      });
  }, [router]);

  // ── Door tap ──────────────────────────────────────────────────────────────
  const handleDoorTap = (door: Door) => {
    setSelectedDoor(door);
    setStage("input");
    setUserText("");
    setTranscriptLines([]);
    setVisibleLines(0);
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!userText.trim() || !selectedDoor) return;

    // 1. Extract intent
    setStage("loading-intent");
    try {
      await fetch("/api/extract-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });
    } catch { /* mock continues */ }

    // 2. Make call
    setStage("loading-call");
    try {
      await fetch("/api/make-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: userText, mode: "calm" }),
      });
    } catch { /* mock continues */ }

    // 3. Fetch scenario lines
    setStage("done");
    await new Promise((r) => setTimeout(r, 1800));

    const res = await fetch(`/api/scenarios?mode=calm&door=${selectedDoor}`);
    const data = await res.json();
    setTranscriptLines(data.lines ?? []);
    setVisibleLines(0);
    setStage("transcript");
  };

  // ── Stagger transcript lines ──────────────────────────────────────────────
  useEffect(() => {
    if (stage !== "transcript" || visibleLines >= transcriptLines.length) return;
    const t = setTimeout(() => {
      setVisibleLines((n) => n + 1);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 900);
    return () => clearTimeout(t);
  }, [stage, visibleLines, transcriptLines.length]);

  // ── Settings switch ───────────────────────────────────────────────────────
  const handleSwitch = () => {
    appModeStorage.set("power");
    fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "power" }),
    }).catch(() => {});
    router.push("/power");
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-32">
      {/* Greeting */}
      <div className="px-6 pt-12 pb-8">
        <p className="text-2xl font-medium text-gray-800 leading-relaxed">
          Hi {name} 👋
        </p>
        <p className="text-2xl font-medium text-gray-800 leading-relaxed">
          What do you need help with today?
        </p>
      </div>

      {/* Door tiles grid */}
      <div className="px-6">
        <div className="grid grid-cols-2 gap-3">
          {DOORS.map((door, i) => {
            const isSelected = selectedDoor === door.id;
            const isLast = i === DOORS.length - 1;
            return (
              <motion.button
                key={door.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleDoorTap(door.id)}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 transition-all ${
                  isLast ? "col-span-2" : ""
                }`}
                style={{
                  height: 100,
                  background: isSelected ? "rgba(124,58,237,0.07)" : "#FAFAFA",
                  borderColor: isSelected ? "#7C3AED" : "#E5E7EB",
                  boxShadow: isSelected
                    ? "0 0 0 3px rgba(124,58,237,0.12)"
                    : "0 1px 4px rgba(0,0,0,0.05)",
                }}
              >
                <span className="text-3xl">{door.emoji}</span>
                <span
                  className="text-sm font-medium"
                  style={{ color: isSelected ? "#7C3AED" : "#374151" }}
                >
                  {door.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Input + transcript area */}
      <AnimatePresence>
        {stage !== "idle" && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="px-6 mt-6 space-y-4"
          >
            {/* Label */}
            <p className="text-base text-gray-600 leading-relaxed">
              Tell me what&apos;s going on — in your own words, no rush
            </p>

            {/* Textarea */}
            {(stage === "input" || stage === "loading-intent" || stage === "loading-call") && (
              <textarea
                ref={inputRef}
                value={userText}
                onChange={(e) => setUserText(e.target.value)}
                disabled={stage !== "input"}
                placeholder="e.g. I need to reschedule my appointment..."
                rows={4}
                className="w-full text-base text-gray-800 placeholder-gray-400 leading-relaxed resize-none focus:outline-none border-2 rounded-2xl p-4 transition-all"
                style={{
                  borderColor: userText ? "#7C3AED" : "#E5E7EB",
                  background: "#FAFAFA",
                }}
              />
            )}

            {/* Loading states */}
            <AnimatePresence mode="wait">
              {stage === "loading-intent" && (
                <motion.div
                  key="intent"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 py-2"
                >
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 rounded-full bg-[#7C3AED]"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                  <p className="text-base text-gray-500">Reading what you wrote...</p>
                </motion.div>
              )}

              {stage === "loading-call" && (
                <motion.div
                  key="call"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 py-2"
                >
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 rounded-full bg-[#7C3AED]"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                  <p className="text-base text-gray-500">Connecting to the call...</p>
                </motion.div>
              )}

              {stage === "done" && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-4 px-5 rounded-2xl"
                  style={{ background: "rgba(124,58,237,0.06)", border: "1.5px solid rgba(124,58,237,0.15)" }}
                >
                  <p className="text-base text-gray-700 leading-relaxed">
                    CallPal is on it. I&apos;ll let you know when it&apos;s done. 💜
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            {stage === "input" && (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
                disabled={!userText.trim()}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-opacity disabled:opacity-40"
                style={{ background: "#7C3AED", boxShadow: "0 4px 16px rgba(124,58,237,0.25)" }}
              >
                Let CallPal handle it 🌿
              </motion.button>
            )}

            {/* Transcript lines (staggered fade-in) */}
            {stage === "transcript" && (
              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Live call
                </p>
                {transcriptLines.slice(0, visibleLines).map((line, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className={`flex ${line.speaker === "agent" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className="max-w-[88%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
                      style={
                        line.speaker === "agent"
                          ? { background: "rgba(124,58,237,0.09)", color: "#4B5563", borderRadius: "18px 18px 4px 18px" }
                          : { background: "#F3F4F6", color: "#374151", borderRadius: "18px 18px 18px 4px" }
                      }
                    >
                      <span className="block text-[10px] font-semibold mb-1"
                        style={{ color: line.speaker === "agent" ? "#7C3AED" : "#9CA3AF" }}>
                        {line.speaker === "agent" ? "CallPal" : "Them"}
                      </span>
                      {line.text}
                    </div>
                  </motion.div>
                ))}
                {visibleLines >= transcriptLines.length && transcriptLines.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center py-4"
                  >
                    <p className="text-sm text-gray-500 mb-4">Call completed 💜</p>
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setStage("idle"); setSelectedDoor(null); }}
                      className="px-6 py-2.5 rounded-full text-sm font-medium border-2 text-gray-600"
                      style={{ borderColor: "#E5E7EB" }}
                    >
                      Start a new call
                    </motion.button>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings icon */}
      <div className="px-6 mt-10 flex justify-end">
        <button
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Settings"
        >
          <Settings size={15} />
          Settings
        </button>
      </div>

      <div ref={bottomRef} />

      <SettingsSheet
        open={showSettings}
        onClose={() => setShowSettings(false)}
        onSwitch={handleSwitch}
      />
    </div>
  );
}
