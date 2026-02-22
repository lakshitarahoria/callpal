import { NextRequest, NextResponse } from "next/server";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  const { agentId, intent } = await req.json();
  await delay(600);

  // In production: call VAPI API to initiate outbound call
  console.log("[VAPI] Initiating call with agent:", agentId, "intent:", intent);

  return NextResponse.json({
    callId: `call_${Date.now()}`,
    status: "initiated",
    estimatedWait: 5,
  });
}
