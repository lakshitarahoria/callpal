"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import CallControls from "@/components/call-controls";
import TranscriptViewer from "@/components/transcript-viewer";
import ScenarioPanel from "@/components/scenario-panel";
import { callStorage, transcriptStorage, profileStorage } from "@/lib/storage";
import type { TranscriptLine, CallState } from "@/lib/types";

const ACCENT = "#f59e0b";
const POLL_INTERVAL = 2000;

export default function RealisticCallPage() {
  const router = useRouter();
  const [callState, setCallState] = useState<CallState | null>(null);
  const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
  const [isEnding, setIsEnding] = useState(false);
  const [callStartTime, setCallStartTime] = useState(Date.now());
  const [mounted, setMounted] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const callIdRef = useRef<string>("");

  // Initialize call
  useEffect(() => {
    setMounted(true);
    const profile = profileStorage.get();
    const saved = callStorage.get();

    if (!profile || !saved?.scenario) {
      router.replace("/realistic/input");
      return;
    }

    const initCall = async () => {
      try {
        const res = await fetch("/api/call/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "realistic", scenario: saved.scenario }),
        });
        const data = await res.json();
        callIdRef.current = data.callId;
        const now = Date.now();
        setCallStartTime(now);
        const newState: CallState = {
          ...saved,
          callId: data.callId,
          status: "calling",
          startTime: now,
        };
        setCallState(newState);
        callStorage.set(newState);
      } catch {
        // Fallback mock
        callIdRef.current = `mock_${Date.now()}`;
      }
    };

    initCall();
  }, [router]);

  // Start polling once callId is known
  useEffect(() => {
    if (!callIdRef.current) return;

    pollRef.current = setInterval(async () => {
      if (isEnding) return;
      try {
        const res = await fetch(`/api/call/${callIdRef.current}/status`);
        const data = await res.json();
        if (data.newLines?.length) {
          setTranscript((prev) => [...prev, ...data.newLines]);
        }
        if (data.status === "ended" && !isEnding) {
          handleEndCall(true);
        }
      } catch {
        // Ignore poll errors
      }
    }, POLL_INTERVAL);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [callIdRef.current, isEnding]); // eslint-disable-line

  const handleEndCall = useCallback(
    async (autoEnded = false) => {
      if (isEnding) return;
      setIsEnding(true);

      if (pollRef.current) clearInterval(pollRef.current);

      try {
        if (!autoEnded) {
          await fetch(`/api/call/${callIdRef.current}/end`, { method: "POST" });
        }

        // Fetch full transcript
        const res = await fetch(`/api/call/${callIdRef.current}/transcript`);
        const data = await res.json();

        const endTime = Date.now();
        transcriptStorage.add({
          callId: callIdRef.current,
          mode: "realistic",
          lines: data.lines ?? transcript,
          metadata: {
            callId: callIdRef.current,
            mode: "realistic",
            startTime: callStartTime,
            endTime,
            duration: endTime - callStartTime,
          },
        });
      } catch {
        // Persist what we have
        transcriptStorage.add({
          callId: callIdRef.current || "local",
          mode: "realistic",
          lines: transcript,
          metadata: {
            callId: callIdRef.current || "local",
            mode: "realistic",
            startTime: callStartTime,
            endTime: Date.now(),
            duration: Date.now() - callStartTime,
          },
        });
      }

      callStorage.clear();
      router.push("/realistic/transcript");
    },
    [isEnding, transcript, callStartTime, router]
  );

  if (!mounted) return null;
  if (!callState) {
    return (
      <div className="flex items-center justify-center min-h-full">
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ background: ACCENT }}
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="h-full flex flex-col"
    >
      {/* Status bar */}
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b"
        style={{ borderColor: `${ACCENT}18`, background: `${ACCENT}06` }}
      >
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="w-2 h-2 rounded-full"
          style={{ background: ACCENT }}
        />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: ACCENT }}>
          Realistic Mode
        </span>
        <span className="text-xs text-slate-600 ml-auto">Billing Dispute Scenario</span>
      </div>

      {/* Main split layout */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-0">
        {/* Left: Scenario panel (40%) */}
        <div
          className="md:w-[40%] md:border-r p-3 overflow-y-auto shrink-0"
          style={{ borderColor: `${ACCENT}14` }}
        >
          {callState.scenario && (
            <ScenarioPanel scenario={callState.scenario} defaultOpen />
          )}
        </div>

        {/* Right: Transcript (60%) */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 p-3 overflow-y-auto">
            <TranscriptViewer
              lines={transcript}
              isStreaming={!isEnding}
              accentColor={ACCENT}
              emptyMessage="Call connecting… first message arriving shortly"
            />
          </div>
        </div>
      </div>

      {/* Controls bar */}
      <div
        className="border-t backdrop-blur-xl"
        style={{
          borderColor: `${ACCENT}18`,
          background: "rgba(15,17,23,0.8)",
        }}
      >
        <CallControls
          onEndCall={() => handleEndCall(false)}
          startTime={callStartTime}
          isEnding={isEnding}
          accentColor={ACCENT}
        />
      </div>
    </motion.div>
  );
}
