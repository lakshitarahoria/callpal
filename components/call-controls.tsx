"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, PhoneOff } from "lucide-react";

interface CallControlsProps {
  onEndCall: () => void;
  startTime: number;
  isEnding?: boolean;
  accentColor?: string;
}

function useTimer(startTime: number) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    setElapsed(Math.floor((Date.now() - startTime) / 1000));
    const iv = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(iv);
  }, [startTime]);
  return elapsed;
}

function formatTimer(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function CallControls({
  onEndCall,
  startTime,
  isEnding = false,
  accentColor = "#2dd4bf",
}: CallControlsProps) {
  const elapsed = useTimer(startTime);
  const [muted, setMuted] = useState(false);

  return (
    <div className="flex items-center gap-4 px-4 py-3">
      {/* Timer */}
      <div className="flex-1">
        <motion.div
          key={elapsed}
          animate={{ opacity: [0.5, 1] }}
          transition={{ duration: 0.4 }}
          className="font-mono text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          {formatTimer(elapsed)}
        </motion.div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <motion.div
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: accentColor }}
          />
          <span className="text-[11px] text-slate-500">
            {isEnding ? "Ending call…" : "Live call"}
          </span>
        </div>
      </div>

      {/* Mute (visual only) */}
      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? "Unmute" : "Mute"}
        className="w-12 h-12 rounded-full flex items-center justify-center border transition-all"
        style={{
          background: muted ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.06)",
          borderColor: muted ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.1)",
        }}
      >
        {muted ? (
          <MicOff size={18} className="text-red-400" />
        ) : (
          <Mic size={18} className="text-slate-400" />
        )}
      </motion.button>

      {/* End call */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={onEndCall}
        disabled={isEnding}
        aria-label="End call"
        className="w-14 h-14 rounded-full flex items-center justify-center transition-all disabled:opacity-50"
        style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.3)" }}
        whileHover={{
          boxShadow: "0 0 24px rgba(239,68,68,0.4), 0 0 48px rgba(239,68,68,0.15)",
          borderColor: "rgba(239,68,68,0.6)",
        }}
      >
        <PhoneOff size={22} className="text-red-400" />
      </motion.button>
    </div>
  );
}
