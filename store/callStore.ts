"use client";

import { create } from "zustand";

export interface Agent {
  id: string;
  name: string;
  type: string;
  avatar: string;
  directness: number;
  tone: number;
  speed: number;
  callStrategy: string[];
}

export interface ExtractedIntent {
  who: string;
  what: string;
  goal: string;
  callType: "medical" | "personal" | "work";
  urgency: "low" | "medium" | "high";
}

export interface TranscriptMessage {
  id: string;
  role: "agent" | "recipient";
  text: string;
  timestamp: string;
}

export interface CallSummary {
  outcome: "success" | "follow-up" | "failed";
  keyDetails: string[];
  actionItems: string[];
  duration: string;
}

export interface CallHistoryItem {
  id: string;
  date: string;
  agent: string;
  recipient: string;
  outcome: "success" | "follow-up" | "failed";
  category: "medical" | "personal" | "work";
  summary: string;
  transcript: TranscriptMessage[];
}

interface CallStore {
  // Input
  userInput: string;
  inputMode: "text" | "voice" | "template" | null;

  // Intent extraction
  extractedIntent: ExtractedIntent | null;
  isExtractingIntent: boolean;

  // Agent
  selectedAgent: Agent | null;
  agents: Agent[];

  // Call state
  callId: string | null;
  callStatus: "idle" | "initiating" | "in-progress" | "ended";
  callDuration: number;
  transcript: TranscriptMessage[];

  // Summary
  callSummary: CallSummary | null;

  // History
  callHistory: CallHistoryItem[];

  // Health
  systemReady: boolean;

  // Actions
  setUserInput: (input: string) => void;
  setInputMode: (mode: "text" | "voice" | "template" | null) => void;
  setExtractedIntent: (intent: ExtractedIntent | null) => void;
  setIsExtractingIntent: (val: boolean) => void;
  setSelectedAgent: (agent: Agent | null) => void;
  setAgents: (agents: Agent[]) => void;
  setCallId: (id: string | null) => void;
  setCallStatus: (status: "idle" | "initiating" | "in-progress" | "ended") => void;
  incrementCallDuration: () => void;
  addTranscriptMessage: (msg: TranscriptMessage) => void;
  setTranscript: (msgs: TranscriptMessage[]) => void;
  setCallSummary: (summary: CallSummary | null) => void;
  addToHistory: (item: CallHistoryItem) => void;
  setCallHistory: (history: CallHistoryItem[]) => void;
  setSystemReady: (val: boolean) => void;
  resetCall: () => void;
  addAgent: (agent: Agent) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  deleteAgent: (id: string) => void;
  cloneAgent: (id: string) => void;
}

const DEFAULT_AGENTS: Agent[] = [
  {
    id: "agent_med",
    name: "MedAssist",
    type: "Medical",
    avatar: "⚕️",
    directness: 65,
    tone: 80,
    speed: 50,
    callStrategy: [
      "Introduce as patient representative",
      "State appointment or prescription purpose clearly",
      "Provide patient details when requested",
      "Confirm next steps and reference numbers",
      "Thank and close professionally",
    ],
  },
  {
    id: "agent_aria",
    name: "Aria",
    type: "General",
    avatar: "✨",
    directness: 75,
    tone: 70,
    speed: 65,
    callStrategy: [
      "Greet warmly and state purpose",
      "Be clear and concise with requests",
      "Listen actively and note key details",
      "Summarize agreed actions before ending",
    ],
  },
  {
    id: "agent_pro",
    name: "ProCall",
    type: "Business",
    avatar: "💼",
    directness: 90,
    tone: 55,
    speed: 80,
    callStrategy: [
      "Use professional greeting and company reference",
      "State business purpose efficiently",
      "Request specific deliverables and timelines",
      "Confirm contacts and follow-up expectations",
    ],
  },
];

export const useCallStore = create<CallStore>((set, get) => ({
  userInput: "",
  inputMode: null,
  extractedIntent: null,
  isExtractingIntent: false,
  selectedAgent: DEFAULT_AGENTS[0],
  agents: DEFAULT_AGENTS,
  callId: null,
  callStatus: "idle",
  callDuration: 0,
  transcript: [],
  callSummary: null,
  callHistory: [],
  systemReady: true,

  setUserInput: (input) => set({ userInput: input }),
  setInputMode: (mode) => set({ inputMode: mode }),
  setExtractedIntent: (intent) => set({ extractedIntent: intent }),
  setIsExtractingIntent: (val) => set({ isExtractingIntent: val }),
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  setAgents: (agents) => set({ agents }),
  setCallId: (id) => set({ callId: id }),
  setCallStatus: (status) => set({ callStatus: status }),
  incrementCallDuration: () => set((s) => ({ callDuration: s.callDuration + 1 })),
  addTranscriptMessage: (msg) =>
    set((s) => ({ transcript: [...s.transcript, msg] })),
  setTranscript: (msgs) => set({ transcript: msgs }),
  setCallSummary: (summary) => set({ callSummary: summary }),
  addToHistory: (item) =>
    set((s) => ({ callHistory: [item, ...s.callHistory] })),
  setCallHistory: (history) => set({ callHistory: history }),
  setSystemReady: (val) => set({ systemReady: val }),

  resetCall: () =>
    set({
      userInput: "",
      inputMode: null,
      extractedIntent: null,
      isExtractingIntent: false,
      callId: null,
      callStatus: "idle",
      callDuration: 0,
      transcript: [],
      callSummary: null,
    }),

  addAgent: (agent) => set((s) => ({ agents: [...s.agents, agent] })),

  updateAgent: (id, updates) =>
    set((s) => ({
      agents: s.agents.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),

  deleteAgent: (id) =>
    set((s) => ({ agents: s.agents.filter((a) => a.id !== id) })),

  cloneAgent: (id) => {
    const original = get().agents.find((a) => a.id === id);
    if (!original) return;
    const clone: Agent = {
      ...original,
      id: `agent_${Date.now()}`,
      name: `${original.name} Copy`,
    };
    set((s) => ({ agents: [...s.agents, clone] }));
  },
}));
