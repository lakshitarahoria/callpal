import { NextResponse } from "next/server";

export async function GET() {
  // In production: check actual service availability
  return NextResponse.json({
    status: "ok",
    services: {
      vapi: true,
      minimax: true,
      llm: true,
    },
    timestamp: new Date().toISOString(),
  });
}
