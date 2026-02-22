import { NextRequest, NextResponse } from "next/server";
import { callStore } from "@/lib/call-store";
import { getConversationTemplate } from "@/lib/mock-data";
import type { CallMode } from "@/lib/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { mode, scenario, guide } = body as {
    mode: CallMode;
    scenario?: string;
    guide?: string;
  };

  if (!mode || !["realistic", "guide"].includes(mode)) {
    return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
  }

  const callId = `call_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  callStore.set(callId, {
    callId,
    mode,
    status: "calling",
    startTime: Date.now(),
    scenario,
    guide,
    allLines: getConversationTemplate(mode),
    deliveredCount: 0,
  });

  return NextResponse.json({ callId, status: "calling" });
}
