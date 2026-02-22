import { NextRequest, NextResponse } from "next/server";
import { callStore } from "@/lib/call-store";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const call = callStore.get(id);

  if (!call) {
    return NextResponse.json({ error: "Call not found" }, { status: 404 });
  }

  const endTime = Date.now();
  callStore.set(id, { ...call, status: "ended", endTime });

  return NextResponse.json({ status: "ended", endTime });
}
