"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus } from "lucide-react";
import { useCallStore, type Agent } from "@/store/callStore";

interface AgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  editAgent?: Agent | null;
}

const AVATARS = ["✨", "⚕️", "💼", "🌟", "🎯", "🔮", "🤝", "📞"];
const TYPES = ["General", "Medical", "Business", "Personal"];

function SliderField({
  label,
  value,
  onChange,
  leftLabel,
  rightLabel,
  color = "#2dd4bf",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  leftLabel?: string;
  rightLabel?: string;
  color?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-slate-300">{label}</span>
        <span className="text-xs font-mono" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-white/10">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all"
          style={{ width: `${value}%`, background: color }}
        />
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
        />
      </div>
      {(leftLabel || rightLabel) && (
        <div className="flex justify-between text-[10px] text-slate-600">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}

export default function AgentModal({ isOpen, onClose, editAgent }: AgentModalProps) {
  const { addAgent, updateAgent } = useCallStore();

  const [form, setForm] = useState<Omit<Agent, "id" | "callStrategy">>({
    name: editAgent?.name ?? "",
    type: editAgent?.type ?? "General",
    avatar: editAgent?.avatar ?? "✨",
    directness: editAgent?.directness ?? 70,
    tone: editAgent?.tone ?? 70,
    speed: editAgent?.speed ?? 70,
  });

  const handleSave = () => {
    if (!form.name.trim()) return;

    const strategy = [
      "Introduce yourself and state purpose clearly",
      "Listen actively and respond to questions",
      "Confirm key details before ending",
      "Thank the recipient and close professionally",
    ];

    if (editAgent) {
      updateAgent(editAgent.id, form);
    } else {
      addAgent({ ...form, id: `agent_${Date.now()}`, callStrategy: strategy });
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-sm mx-auto backdrop-blur-2xl bg-[#161b27]/95 border border-white/10 rounded-3xl p-6 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-lg font-bold text-white"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                {editAgent ? "Edit Agent" : "Create New Agent"}
              </h2>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </motion.button>
            </div>

            <div className="space-y-5">
              {/* Avatar picker */}
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2 block">
                  Avatar
                </label>
                <div className="flex gap-2 flex-wrap">
                  {AVATARS.map((av) => (
                    <motion.button
                      key={av}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setForm((f) => ({ ...f, avatar: av }))}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all ${
                        form.avatar === av
                          ? "border-[#2dd4bf]/60 bg-[#2dd4bf]/10"
                          : "border-white/10 bg-white/5"
                      }`}
                    >
                      {av}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2 block">
                  Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. MedAssist"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-600 text-sm focus:outline-none focus:border-[#2dd4bf]/40 focus:ring-1 focus:ring-[#2dd4bf]/20"
                />
              </div>

              {/* Type */}
              <div>
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2 block">
                  Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TYPES.map((t) => (
                    <motion.button
                      key={t}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setForm((f) => ({ ...f, type: t }))}
                      className={`py-2 rounded-xl text-sm font-medium border transition-all ${
                        form.type === t
                          ? "border-[#2dd4bf]/50 bg-[#2dd4bf]/10 text-[#2dd4bf]"
                          : "border-white/10 bg-white/5 text-slate-400"
                      }`}
                    >
                      {t}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-4 pt-1">
                <SliderField
                  label="Directness"
                  value={form.directness}
                  onChange={(v) => setForm((f) => ({ ...f, directness: v }))}
                  leftLabel="Gentle"
                  rightLabel="Direct"
                  color="#2dd4bf"
                />
                <SliderField
                  label="Tone"
                  value={form.tone}
                  onChange={(v) => setForm((f) => ({ ...f, tone: v }))}
                  leftLabel="Casual"
                  rightLabel="Formal"
                  color="#a855f7"
                />
                <SliderField
                  label="Speed"
                  value={form.speed}
                  onChange={(v) => setForm((f) => ({ ...f, speed: v }))}
                  leftLabel="Slow"
                  rightLabel="Fast"
                  color="#2dd4bf"
                />
              </div>

              {/* Save */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleSave}
                className="w-full py-3.5 rounded-2xl font-semibold text-[#0f1117] flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #2dd4bf, #14b8a6)" }}
              >
                <Plus size={18} />
                {editAgent ? "Save Changes" : "Create Agent"}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
