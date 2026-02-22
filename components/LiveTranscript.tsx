"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TranscriptMessage } from "@/store/callStore";

interface LiveTranscriptProps {
  messages: TranscriptMessage[];
}

export default function LiveTranscript({ messages }: LiveTranscriptProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="overflow-y-auto max-h-56 space-y-3 px-1 scrollbar-thin">
      <AnimatePresence initial={false}>
        {messages.map((msg) => {
          const isAgent = msg.role === "agent";
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 28 }}
              className={`flex ${isAgent ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isAgent
                    ? "bg-[#2dd4bf]/15 border border-[#2dd4bf]/20 text-slate-100 rounded-br-sm"
                    : "bg-white/8 border border-white/10 text-slate-300 rounded-bl-sm"
                }`}
              >
                <span
                  className={`text-[10px] font-medium block mb-1 ${
                    isAgent ? "text-[#2dd4bf]" : "text-slate-500"
                  }`}
                >
                  {isAgent ? "CallPal Agent" : "Recipient"}
                </span>
                {msg.text}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
      <div ref={bottomRef} />
    </div>
  );
}
