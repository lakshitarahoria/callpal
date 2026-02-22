import { NextRequest, NextResponse } from "next/server";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_TRANSCRIPT = [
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
    text: "Your confirmation is RX-2847. Anything else I can help with?",
    timestamp: new Date().toISOString(),
  },
];

export async function POST(req: NextRequest) {
  const { callId } = await req.json();
  await delay(400);

  // In production: stream real-time transcript from VAPI websocket
  console.log("[Transcript] Fetching for call:", callId);

  return NextResponse.json(MOCK_TRANSCRIPT);
}
