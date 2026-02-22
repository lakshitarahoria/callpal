import { NextRequest, NextResponse } from "next/server";
import { callStore } from "@/lib/call-store";
import { LINES_PER_POLL } from "@/lib/mock-data";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const call = callStore.get(id);

  if (!call) {
    return NextResponse.json({ error: "Call not found" }, { status: 404 });
  }

  // If already ended, return no new lines
  if (call.status === "ended") {
    return NextResponse.json({
      status: "ended",
      newLines: [],
      deliveredCount: call.deliveredCount,
      hasMore: false,
    });
  }

  // Slice out the next batch of lines
  const start = call.deliveredCount;
  const end = Math.min(start + LINES_PER_POLL, call.allLines.length);
  const newLines = call.allLines.slice(start, end);

  // Update delivered count
  call.deliveredCount = end;

  // Auto-end when all lines delivered
  const hasMore = call.deliveredCount < call.allLines.length;
  if (!hasMore) {
    call.status = "ended";
    call.endTime = Date.now();
  }

  callStore.set(id, call);

  return NextResponse.json({
    status: call.status,
    newLines,
    deliveredCount: call.deliveredCount,
    hasMore,
  });
}
