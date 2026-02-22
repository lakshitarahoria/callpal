import { NextRequest, NextResponse } from "next/server";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(req: NextRequest) {
  const { text } = await req.json();
  await delay(800);

  // In production: call MiniMax TTS API and return audio URL
  console.log("[TTS] Generating audio for:", text);

  return NextResponse.json({ audioUrl: "", success: true });
}
