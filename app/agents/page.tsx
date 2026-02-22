"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Copy, Trash2 } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import AgentModal from "@/components/AgentModal";
import { useCallStore, type Agent } from "@/store/callStore";

function StatMini({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex-1">
      <div className="h-1 rounded-full bg-white/10 mb-1 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <div className="text-[9px] text-slate-600">{label}</div>
    </div>
  );
}

function AgentCard({ agent, onEdit, index }: { agent: Agent; onEdit: (a: Agent) => void; index: number }) {
  const { deleteAgent, cloneAgent, setSelectedAgent } = useCallStore();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.93 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, type: "spring", stiffness: 300, damping: 25 }}
      layout
    >
      <GlassCard className="p-4 relative overflow-hidden">
        {/* Avatar + name */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3 + index, repeat: Infinity, ease: "easeInOut" }}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
              style={{
                background: "linear-gradient(135deg, rgba(45,212,191,0.1), rgba(168,85,247,0.1))",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {agent.avatar}
            </motion.div>
            <div>
              <h3
                className="text-sm font-bold text-white"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                {agent.name}
              </h3>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#2dd4bf]/10 text-[#2dd4bf] font-medium">
                {agent.type}
              </span>
            </div>
          </div>
        </div>

        {/* Stat bars */}
        <div className="flex gap-3 mb-4">
          <StatMini label="Direct" value={agent.directness} color="#2dd4bf" />
          <StatMini label="Formal" value={agent.tone} color="#a855f7" />
          <StatMini label="Speed" value={agent.speed} color="#f59e0b" />
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedAgent(agent)}
            className="flex-1 py-2 rounded-xl text-xs font-medium text-[#0f1117] flex items-center justify-center gap-1.5"
            style={{ background: "linear-gradient(135deg, #2dd4bf, #14b8a6)" }}
          >
            Select
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(agent)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white"
          >
            <Pencil size={13} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => cloneAgent(agent.id)}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white"
          >
            <Copy size={13} />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              if (confirmDelete) {
                deleteAgent(agent.id);
              } else {
                setConfirmDelete(true);
                setTimeout(() => setConfirmDelete(false), 2500);
              }
            }}
            className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all ${
              confirmDelete
                ? "bg-red-500/20 border-red-500/30 text-red-400"
                : "bg-white/5 border-white/10 text-slate-400 hover:text-red-400"
            }`}
          >
            <Trash2 size={13} />
          </motion.button>
        </div>

        {confirmDelete && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[10px] text-red-400 text-center mt-2"
          >
            Tap again to delete
          </motion.p>
        )}
      </GlassCard>
    </motion.div>
  );
}

export default function AgentsPage() {
  const { agents, selectedAgent } = useCallStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Agent | null>(null);

  const handleEdit = (agent: Agent) => {
    setEditTarget(agent);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditTarget(null);
    setModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-full px-4 pt-6 pb-4"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "var(--font-sora)" }}
          >
            Agent Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {agents.length} agent{agents.length !== 1 ? "s" : ""}
            {selectedAgent && ` · ${selectedAgent.name} active`}
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.93 }}
          onClick={handleCreate}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-sm text-[#0f1117]"
          style={{ background: "linear-gradient(135deg, #2dd4bf, #14b8a6)" }}
        >
          <Plus size={16} />
          New
        </motion.button>
      </div>

      {/* Selected agent highlight */}
      {selectedAgent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-4 px-3 py-2 rounded-xl bg-[#2dd4bf]/8 border border-[#2dd4bf]/15 flex items-center gap-2"
        >
          <span className="text-base">{selectedAgent.avatar}</span>
          <span className="text-xs text-[#2dd4bf] font-medium">
            {selectedAgent.name} is currently selected
          </span>
        </motion.div>
      )}

      {/* Agent grid */}
      <AnimatePresence>
        {agents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="text-4xl mb-4">🤖</div>
            <p className="text-slate-400 text-sm">No agents yet</p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCreate}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#2dd4bf]/10 border border-[#2dd4bf]/20 text-sm text-[#2dd4bf] font-medium"
            >
              Create your first agent
            </motion.button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {agents.map((agent, i) => (
              <AgentCard key={agent.id} agent={agent} onEdit={handleEdit} index={i} />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Modal */}
      <AgentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editAgent={editTarget}
      />
    </motion.div>
  );
}
