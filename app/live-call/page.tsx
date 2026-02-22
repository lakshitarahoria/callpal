"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PhoneOff, Wifi } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import ReactiveAvatar from "@/components/ReactiveAvatar";
import LiveTranscript from "@/components/LiveTranscript";
import { useCallStore } from "@/store/callStore";
import { api } from "@/services/api";
import type { TranscriptMessage } from "@/store/callStore";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const MOCK_SUMMARY = {
  outcome: "success" as const,
  keyDetails: [
    "Appointment rescheduled to Tuesday at 2:00pm",
    "Confirmation number: RX-2847",
    "Dr. Smith's receptionist confirmed the change",
  ],
  actionItems: [
    "Add new appointment to calendar",
    "Arrive 10 minutes early",
    "Bring insurance card",
  ],
  duration: "2:34",
};

export default function LiveCallPage() {
  const router = useRouter();
  const {
    selectedAgent,
    callId,
    callStatus,
    callDuration,
    transcript,
    setCallStatus,
    setCallSummary,
    addToHistory,
    incrementCallDuration,
    setTranscript,
    addTranscriptMessage,
    extractedIntent,
    resetCall,
  } = useCallStore();

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [signalStrength, setSignalStrength] = useState(3);

  // Timer
  useEffect(() => {
    if (callStatus !== "in-progress") return;
    const timer = setInterval(incrementCallDuration, 1000);
    return () => clearInterval(timer);
  }, [callStatus, incrementCallDuration]);

  // Simulate incoming transcript messages
  useEffect(() => {
    if (callStatus !== "in-progress") return;
    let idx = 0;

    const addNext = async () => {
      if (!callId) return;
      const msgs = await api.getTranscript(callId);
      if (idx < msgs.length) {
        addTranscriptMessage(msgs[idx]);
        setIsSpeaking(msgs[idx].role === "agent");
        setTimeout(() => setIsSpeaking(false), 2000);
        idx++;
        const nextDelay = 3000 + Math.random() * 2000;
        setTimeout(addNext, nextDelay);
      }
    };

    const start = setTimeout(addNext, 1500);
    return () => clearTimeout(start);
  }, [callStatus, callId]); // eslint-disable-line

  // Signal variation
  useEffect(() => {
    const iv = setInterval(() => {
      setSignalStrength(Math.random() > 0.8 ? 2 : 3);
    }, 4000);
    return () => clearInterval(iv);
  }, []);

  const handleEndCall = useCallback(() => {
    setCallStatus("ended");
    setCallSummary(MOCK_SUMMARY);

    if (selectedAgent && extractedIntent) {
      addToHistory({
        id: `hist_${Date.now()}`,
        date: new Date().toISOString(),
        agent: selectedAgent.name,
        recipient: extractedIntent.who,
        outcome: MOCK_SUMMARY.outcome,
        category: extractedIntent.callType,
        summary: MOCK_SUMMARY.keyDetails[0],
        transcript,
      });
    }

    router.push("/summary");
  }, [setCallStatus, setCallSummary, addToHistory, selectedAgent, extractedIntent, transcript, router]);

  // Auto-end after full transcript
  useEffect(() => {
    if (transcript.length >= 6 && callStatus === "in-progress") {
      const t = setTimeout(handleEndCall, 4000);
      return () => clearTimeout(t);
    }
  }, [transcript.length, callStatus, handleEndCall]);

  const agent = selectedAgent;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-full px-4 pt-6 pb-4 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="w-2 h-2 rounded-full bg-[#2dd4bf]"
            />
            <span className="text-xs font-semibold text-[#2dd4bf] uppercase tracking-wider">
              Live Call
            </span>
          </div>
          <h1
            className="text-lg font-bold text-white mt-0.5"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            {extractedIntent?.who ?? "In Progress"}
          </h1>
        </div>
        <div className="text-right">
          <div className="font-mono text-lg text-white font-bold">
            {formatTime(callDuration)}
          </div>
          <div className="flex items-center justify-end gap-1 mt-0.5">
            <Wifi size={12} className={signalStrength === 3 ? "text-[#2dd4bf]" : "text-amber-400"} />
            <span className="text-[10px] text-slate-500">
              {signalStrength === 3 ? "Strong" : "Fair"}
            </span>
          </div>
        </div>
      </div>

      {/* Reactive Avatar — Hero */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <ReactiveAvatar
            agentAvatar={agent?.avatar ?? "✨"}
            isActive={callStatus === "in-progress"}
            isSpeaking={isSpeaking}
            size={200}
          />
          {/* Agent name badge */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl whitespace-nowrap"
          >
            <span className="text-xs text-slate-400">{agent?.name ?? "Agent"}</span>
          </motion.div>
        </div>
      </div>

      {/* Status message */}
      <motion.div
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-center mb-4"
      >
        <p className="text-sm text-slate-400">
          {isSpeaking ? `${agent?.name ?? "Agent"} is speaking…` : "Waiting for response…"}
        </p>
      </motion.div>

      {/* Live transcript */}
      <div className="flex-1 mb-4">
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#2dd4bf] animate-pulse" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Live Transcript
            </span>
          </div>
          {transcript.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-slate-600">
              <motion.div
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-2xl mb-2"
              >
                📞
              </motion.div>
              <p className="text-xs">Connecting…</p>
            </div>
          ) : (
            <LiveTranscript messages={transcript} />
          )}
        </GlassCard>
      </div>

      {/* End call button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleEndCall}
        className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-3 relative overflow-hidden group"
        style={{
          background: "rgba(239,68,68,0.15)",
          border: "1px solid rgba(239,68,68,0.25)",
        }}
        whileHover={{
          boxShadow: "0 0 30px rgba(239,68,68,0.3), 0 0 60px rgba(239,68,68,0.15)",
          borderColor: "rgba(239,68,68,0.5)",
        }}
        transition={{ duration: 0.2 }}
      >
        <PhoneOff size={20} className="text-red-400" />
        <span className="text-red-400" style={{ fontFamily: "var(--font-sora)" }}>
          End Call
        </span>
      </motion.button>
    </motion.div>
  );
}
