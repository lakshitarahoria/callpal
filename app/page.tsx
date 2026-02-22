"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function ModeSelectionPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [selecting, setSelecting] = useState<"calm" | "power" | null>(null);

  useEffect(() => {
    setMounted(true);
    // If mode already chosen, skip directly to home
    try {
      const saved = localStorage.getItem("callpal_app_mode");
      if (saved === "calm") router.replace("/calm");
      else if (saved === "power") router.replace("/power");
    } catch {
      // ignore
    }
  }, [router]);

  const handleSelect = async (mode: "calm" | "power") => {
    setSelecting(mode);
    try {
      localStorage.setItem("callpal_app_mode", mode);
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
    } catch {
      // Best-effort — proceed regardless
    }
    router.push(mode === "calm" ? "/calm" : "/power");
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 py-12">
      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="text-center mb-10"
      >
        <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-4">
          CallPal
        </p>
        <h1 className="text-2xl font-semibold text-gray-800 leading-snug">
          How would you like CallPal to feel?
        </h1>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {/* Calm & Guided */}
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleSelect("calm")}
          disabled={selecting !== null}
          className="relative flex flex-col items-center gap-3 p-6 rounded-2xl text-left border-2 transition-shadow"
          style={{
            background: "rgba(124, 58, 237, 0.08)",
            borderColor: "#7C3AED",
            boxShadow:
              selecting === "calm"
                ? "0 0 0 4px rgba(124,58,237,0.15)"
                : "0 2px 12px rgba(124,58,237,0.12)",
          }}
        >
          {selecting === "calm" && (
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ background: "rgba(124,58,237,0.06)" }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
          <span className="text-4xl">🌿</span>
          <div>
            <p className="text-sm font-semibold text-gray-800">Calm &amp; Guided</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Step-by-step. No rush. Built for focus.
            </p>
          </div>
        </motion.button>

        {/* Quick & Simple */}
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => handleSelect("power")}
          disabled={selecting !== null}
          className="relative flex flex-col items-center gap-3 p-6 rounded-2xl text-left border-2 transition-shadow"
          style={{
            background: "#F9FAFB",
            borderColor: selecting === "power" ? "#3B82F6" : "#D1D5DB",
            boxShadow:
              selecting === "power"
                ? "0 0 0 4px rgba(59,130,246,0.12)"
                : "0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          {selecting === "power" && (
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ background: "rgba(59,130,246,0.04)" }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
          <span className="text-4xl">⚡</span>
          <div>
            <p className="text-sm font-semibold text-gray-800">Quick &amp; Simple</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              Type it, send it, done.
            </p>
          </div>
        </motion.button>
      </div>

      {/* Footer note */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-xs text-gray-400 mt-8"
      >
        You can change this anytime in Settings
      </motion.p>
    </div>
  );
}
