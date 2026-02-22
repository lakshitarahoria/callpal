import { NextRequest, NextResponse } from "next/server";

declare global {
  // eslint-disable-next-line no-var
  var _profileStore: { name: string; mode?: string } | undefined;
}

function getProfile() {
  return (
    global._profileStore ?? (global._profileStore = { name: "Alex", mode: undefined })
  );
}

const RECENT_CALLS = [
  {
    id: "hist_1",
    date: "2024-01-15T10:30:00Z",
    door: "doctor",
    recipient: "Dr. Smith's Office",
    outcome: "success",
    summary: "Rescheduled appointment to Tuesday 2pm. Confirmation #RX-2847.",
  },
  {
    id: "hist_2",
    date: "2024-01-12T14:00:00Z",
    door: "pharmacy",
    recipient: "City Pharmacy",
    outcome: "success",
    summary: "Prescription refill confirmed ready for pickup after 3pm.",
  },
  {
    id: "hist_3",
    date: "2024-01-10T09:15:00Z",
    door: "insurance",
    recipient: "BlueCross Insurance",
    outcome: "follow-up",
    summary: "Callback requested within 2 business days. Claim #456789.",
  },
];

export async function GET() {
  const profile = getProfile();
  return NextResponse.json({
    name: profile.name,
    mode: profile.mode,
    recentCalls: RECENT_CALLS,
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const profile = getProfile();

  if (body.name !== undefined) profile.name = body.name;
  if (body.mode !== undefined) profile.mode = body.mode;

  return NextResponse.json({ success: true, profile });
}
