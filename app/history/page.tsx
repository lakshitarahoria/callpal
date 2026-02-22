"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, Stethoscope, Briefcase, User2, Search } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { SkeletonCard } from "@/components/SkeletonLoader";
import { useCallStore, type CallHistoryItem } from "@/store/callStore";
import { api } from "@/services/api";

const FILTERS = ["All", "Medical", "Personal", "Work"] as const;
type Filter = (typeof FILTERS)[number];

const OUTCOME_BADGE = {
  success: { label: "Success", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  "follow-up": { label: "Follow-up", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  failed: { label: "Failed", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
};

const CATEGORY_ICON = {
  medical: Stethoscope,
  work: Briefcase,
  personal: User2,
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function HistoryItem({ item, index }: { item: CallHistoryItem; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const badge = OUTCOME_BADGE[item.outcome];
  const Icon = CATEGORY_ICON[item.category] ?? User2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
    >
      <GlassCard
        interactive
        onClick={() => setIsExpanded((e) => !e)}
        className="overflow-hidden"
      >
        {/* Summary row */}
        <div className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 shrink-0">
            <Icon size={18} className="text-slate-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-white truncate">{item.recipient}</span>
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0"
                style={{ background: badge.bg, color: badge.color }}
              >
                {badge.label}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">{item.agent}</span>
              <span className="text-[11px] text-slate-600">·</span>
              <span className="text-[11px] text-slate-600">{formatDate(item.date)}</span>
            </div>
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-slate-500 shrink-0"
          >
            <ChevronDown size={16} />
          </motion.div>
        </div>

        {/* Expanded content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 pt-0 border-t border-white/5 space-y-3">
                {/* AI Summary */}
                <div>
                  <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                    AI Summary
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                </div>

                {/* Transcript preview */}
                {item.transcript && item.transcript.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Transcript
                    </h4>
                    <div className="space-y-2 max-h-36 overflow-y-auto">
                      {item.transcript.slice(0, 4).map((msg) => (
                        <div
                          key={msg.id}
                          className={`text-xs px-3 py-2 rounded-xl leading-relaxed ${
                            msg.role === "agent"
                              ? "bg-[#2dd4bf]/8 text-slate-200 border border-[#2dd4bf]/10"
                              : "bg-white/5 text-slate-400"
                          }`}
                        >
                          <span
                            className={`font-medium mr-1.5 ${
                              msg.role === "agent" ? "text-[#2dd4bf]" : "text-slate-500"
                            }`}
                          >
                            {msg.role === "agent" ? "Agent:" : "Them:"}
                          </span>
                          {msg.text}
                        </div>
                      ))}
                      {item.transcript.length > 4 && (
                        <p className="text-[10px] text-slate-600 text-center">
                          +{item.transcript.length - 4} more messages
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
    </motion.div>
  );
}

export default function HistoryPage() {
  const { callHistory, setCallHistory } = useCallStore();
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(callHistory.length === 0);

  useEffect(() => {
    if (callHistory.length === 0) {
      setIsLoading(true);
      api.getProfile().then((profile) => {
        setCallHistory(profile.callHistory);
        setIsLoading(false);
      });
    }
  }, [callHistory.length, setCallHistory]);

  const filtered = callHistory.filter((item) => {
    const matchesFilter =
      filter === "All" || item.category.toLowerCase() === filter.toLowerCase();
    const matchesSearch =
      !search ||
      item.recipient.toLowerCase().includes(search.toLowerCase()) ||
      item.summary.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-full px-4 pt-6 pb-4"
    >
      {/* Header */}
      <div className="mb-5">
        <h1
          className="text-xl font-bold text-white"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          Call History
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">{callHistory.length} calls on record</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search calls…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-[#2dd4bf]/30"
        />
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <motion.button
            key={f}
            whileTap={{ scale: 0.93 }}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all border ${
              filter === f
                ? "border-[#2dd4bf]/40 bg-[#2dd4bf]/10 text-[#2dd4bf]"
                : "border-white/10 bg-white/5 text-slate-500"
            }`}
          >
            {f}
          </motion.button>
        ))}
      </div>

      {/* History list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="text-4xl mb-4">📭</div>
          <p className="text-slate-400 text-sm">No calls found</p>
          <p className="text-slate-600 text-xs mt-1">Try changing the filter or search term</p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item, i) => (
            <HistoryItem key={item.id} item={item} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
