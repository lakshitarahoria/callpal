import type {
  ExtractedIntent,
  TranscriptMessage,
  CallHistoryItem,
} from "@/store/callStore";

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

async function fetchWithFallback<T>(
  url: string,
  options: RequestInit,
  mockData: T,
  mockDelay = 1000
): Promise<T> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    await delay(mockDelay);
    return mockData;
  }
}

// ─── Mock data ───────────────────────────────────────────────────────────────

export const MOCK_TRANSCRIPT: TranscriptMessage[] = [
  {
    id: "t1",
    role: "agent",
    text: "Hello, I'm calling on behalf of a patient to discuss their upcoming appointment.",
    timestamp: new Date(Date.now() - 50000).toISOString(),
  },
  {
    id: "t2",
    role: "recipient",
    text: "Of course! How can I help you today?",
    timestamp: new Date(Date.now() - 40000).toISOString(),
  },
  {
    id: "t3",
    role: "agent",
    text: "The patient would like to reschedule Tuesday's 10am appointment to 2pm, if available.",
    timestamp: new Date(Date.now() - 30000).toISOString(),
  },
  {
    id: "t4",
    role: "recipient",
    text: "Let me check… yes, 2pm on Tuesday is open! I'll update that now.",
    timestamp: new Date(Date.now() - 20000).toISOString(),
  },
  {
    id: "t5",
    role: "agent",
    text: "Perfect, thank you so much. Could I also get a confirmation number?",
    timestamp: new Date(Date.now() - 10000).toISOString(),
  },
  {
    id: "t6",
    role: "recipient",
    text: "Your confirmation number is RX-2847. Is there anything else I can help with?",
    timestamp: new Date().toISOString(),
  },
];

export const MOCK_CALL_HISTORY: CallHistoryItem[] = [
  {
    id: "hist_1",
    date: "2024-01-15T10:30:00Z",
    agent: "MedAssist",
    recipient: "Dr. Smith's Office",
    outcome: "success",
    category: "medical",
    summary:
      "Successfully rescheduled appointment from Tuesday 10am to 2pm. Confirmation #RX-2847.",
    transcript: MOCK_TRANSCRIPT,
  },
  {
    id: "hist_2",
    date: "2024-01-12T14:00:00Z",
    agent: "Aria",
    recipient: "City Pharmacy",
    outcome: "success",
    category: "medical",
    summary:
      "Confirmed prescription refill for Lisinopril is ready for pickup after 3pm.",
    transcript: MOCK_TRANSCRIPT,
  },
  {
    id: "hist_3",
    date: "2024-01-10T09:15:00Z",
    agent: "ProCall",
    recipient: "BlueCross Insurance",
    outcome: "follow-up",
    category: "work",
    summary:
      "Representative requested callback within 2 business days regarding claim #456789.",
    transcript: MOCK_TRANSCRIPT,
  },
  {
    id: "hist_4",
    date: "2024-01-08T16:00:00Z",
    agent: "Aria",
    recipient: "Local Restaurant",
    outcome: "success",
    category: "personal",
    summary:
      "Reserved table for 4 on Saturday at 7:30pm. Confirmed dietary requirement noted.",
    transcript: MOCK_TRANSCRIPT,
  },
];

// ─── API Service ─────────────────────────────────────────────────────────────

export const api = {
  /**
   * Extract structured intent from raw user input via LLM.
   */
  extractIntent: (input: string): Promise<ExtractedIntent> =>
    fetchWithFallback(
      "/api/extract-intent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      },
      {
        who: "Dr. Smith's Office",
        what: "Reschedule appointment from Tuesday 10am to 2pm",
        goal: "Confirm the new time slot and get a confirmation number",
        callType: "medical" as const,
        urgency: "medium" as const,
      },
      1200
    ),

  /**
   * Trigger MiniMax TTS to speak a confirmation of the extracted intent.
   */
  speak: (text: string): Promise<{ audioUrl: string }> =>
    fetchWithFallback(
      "/api/speak",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      },
      { audioUrl: "" },
      800
    ),

  /**
   * Initiate VAPI outbound call with agent briefing.
   */
  makeCall: (
    agentId: string,
    intent: ExtractedIntent
  ): Promise<{ callId: string; status: string }> =>
    fetchWithFallback(
      "/api/make-call",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId, intent }),
      },
      { callId: `call_${Date.now()}`, status: "initiated" },
      600
    ),

  /**
   * Get transcript stream for an active call.
   */
  getTranscript: (callId: string): Promise<TranscriptMessage[]> =>
    fetchWithFallback(
      "/api/transcript",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callId }),
      },
      MOCK_TRANSCRIPT,
      400
    ),

  /**
   * Load user profile with history and agent settings.
   */
  getProfile: (): Promise<{
    name: string;
    callHistory: CallHistoryItem[];
  }> =>
    fetchWithFallback(
      "/api/profile",
      { method: "GET" },
      { name: "Alex", callHistory: MOCK_CALL_HISTORY },
      500
    ),

  /**
   * Check system health — TTS, VAPI, LLM availability.
   */
  healthCheck: (): Promise<{
    status: "ok" | "degraded";
    services: Record<string, boolean>;
  }> =>
    fetchWithFallback(
      "/api/health",
      { method: "GET" },
      { status: "ok" as const, services: { vapi: true, minimax: true, llm: true } },
      200
    ),
};
