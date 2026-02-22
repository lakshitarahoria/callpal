import { NextRequest, NextResponse } from "next/server";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  const { input } = await req.json();
  await delay(1200);

  // In production this would call your LLM (Claude/GPT-4)
  const intent = {
    who: input?.toLowerCase().includes("pharmacy")
      ? "City Pharmacy"
      : "Dr. Smith's Office",
    what: input || "Confirm appointment details",
    goal: "Complete the task and get confirmation",
    callType: input?.toLowerCase().includes("pharmacy") ? "medical" : "medical",
    urgency: "medium",
  };

  return NextResponse.json(intent);
}
