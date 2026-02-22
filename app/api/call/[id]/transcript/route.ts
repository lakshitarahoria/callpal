import { NextRequest, NextResponse } from "next/server";
import { callStore } from "@/lib/call-store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const call = callStore.get(id);

  if (!call) {
    return NextResponse.json({ error: "Call not found" }, { status: 404 });
  }

  const duration =
    call.endTime && call.startTime ? call.endTime - call.startTime : undefined;

  return NextResponse.json({
    callId: call.callId,
    lines: call.allLines.slice(0, call.deliveredCount),
    metadata: {
      callId: call.callId,
      mode: call.mode,
      startTime: call.startTime,
      endTime: call.endTime,
      duration,
    },
  });
}
