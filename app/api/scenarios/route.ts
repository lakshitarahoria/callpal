import { NextRequest, NextResponse } from "next/server";

type Door = "doctor" | "bank" | "pharmacy" | "insurance" | "utility";
type Mode = "calm" | "power";

interface ScenarioLine {
  speaker: "agent" | "recipient";
  text: string;
}

const CALM_SCRIPTS: Record<Door, ScenarioLine[]> = {
  doctor: [
    { speaker: "agent", text: "Good morning! I'm calling on behalf of Alex to schedule a check-up appointment." },
    { speaker: "recipient", text: "Of course! Let me check availability. We have Tuesday at 2pm or Thursday at 10am." },
    { speaker: "agent", text: "Tuesday at 2pm would be perfect, thank you so much." },
    { speaker: "recipient", text: "Wonderful. I've noted that down. Can I confirm the date of birth on file?" },
    { speaker: "agent", text: "Yes, it's March 12th, 1990." },
    { speaker: "recipient", text: "Perfect. Appointment confirmed for Tuesday at 2pm. A reminder text will go out the day before." },
    { speaker: "agent", text: "That's great. Should they bring anything specific?" },
    { speaker: "recipient", text: "Just their insurance card and a list of current medications. We look forward to seeing them!" },
    { speaker: "agent", text: "Wonderful, thank you so much for your help today." },
  ],
  bank: [
    { speaker: "agent", text: "Hi, I'm calling on behalf of Alex regarding their account." },
    { speaker: "recipient", text: "Thank you for calling. How can I help you today?" },
    { speaker: "agent", text: "Alex would like to dispute a charge from last Tuesday — it appears to be a duplicate." },
    { speaker: "recipient", text: "I can see that transaction. Let me flag it for review right now." },
    { speaker: "agent", text: "Thank you. How long does the review typically take?" },
    { speaker: "recipient", text: "Usually 3 to 5 business days. We'll send a notification once it's resolved." },
    { speaker: "agent", text: "That's very helpful. Is there a reference number for this dispute?" },
    { speaker: "recipient", text: "Yes, your reference number is DISP-4892. Is there anything else I can help with?" },
    { speaker: "agent", text: "No, that covers everything. Thank you for your time!" },
  ],
  pharmacy: [
    { speaker: "agent", text: "Hello, I'm calling on behalf of Alex about a prescription refill." },
    { speaker: "recipient", text: "Hi there! What's the name and date of birth for the patient?" },
    { speaker: "agent", text: "Alex, date of birth March 12th, 1990." },
    { speaker: "recipient", text: "I can see the prescription here. It's ready for pickup today." },
    { speaker: "agent", text: "Wonderful! What are the pickup hours?" },
    { speaker: "recipient", text: "We're open until 8pm today. You can also use drive-through if that's more comfortable." },
    { speaker: "agent", text: "The drive-through option is great, thank you." },
    { speaker: "recipient", text: "Our pleasure! We'll have it waiting at the drive-through window." },
  ],
  insurance: [
    { speaker: "agent", text: "Good afternoon, I'm calling on behalf of Alex about a recent claim." },
    { speaker: "recipient", text: "Happy to help. Could I have the policy number?" },
    { speaker: "agent", text: "Yes, it's POL-78342-B." },
    { speaker: "recipient", text: "Thank you. I can see claim #456789 here. It's currently under review." },
    { speaker: "agent", text: "Do you have an estimated timeline for the decision?" },
    { speaker: "recipient", text: "The review should be complete within 7 to 10 business days. We'll notify you by email." },
    { speaker: "agent", text: "Is there any additional information needed from Alex's side?" },
    { speaker: "recipient", text: "No, everything looks complete. No further action needed right now." },
    { speaker: "agent", text: "That's a relief. Thank you so much for the update!" },
  ],
  utility: [
    { speaker: "agent", text: "Hi, I'm calling on behalf of Alex about their electricity bill." },
    { speaker: "recipient", text: "Sure! What's the account number or service address?" },
    { speaker: "agent", text: "Account number UT-29341, 142 Maple Street." },
    { speaker: "recipient", text: "Got it. I can see the account. There's a balance of $142 due on the 15th." },
    { speaker: "agent", text: "Alex would like to arrange a payment plan if possible." },
    { speaker: "recipient", text: "Absolutely. We can split it into 3 equal payments with no additional fees." },
    { speaker: "agent", text: "That would be perfect. Can you set that up?" },
    { speaker: "recipient", text: "Done! First payment of $47.33 due on the 15th. You'll receive a confirmation email shortly." },
    { speaker: "agent", text: "That's incredibly helpful. Thank you for making this so easy." },
  ],
};

const POWER_SCRIPTS: Record<Door, ScenarioLine[]> = {
  doctor: [
    { speaker: "agent", text: "Calling Dr. Thompson's office to schedule check-up." },
    { speaker: "recipient", text: "What dates work? We have Tue 2pm or Thu 10am." },
    { speaker: "agent", text: "Tuesday 2pm. DOB 03/12/1990." },
    { speaker: "recipient", text: "Confirmed. Reminder sent. Bring insurance card." },
  ],
  bank: [
    { speaker: "agent", text: "Disputing duplicate charge on account, last Tuesday." },
    { speaker: "recipient", text: "Transaction flagged. Reference: DISP-4892. 3–5 days." },
    { speaker: "agent", text: "Confirmed. Any further action needed?" },
    { speaker: "recipient", text: "No. Email notification when resolved." },
  ],
  pharmacy: [
    { speaker: "agent", text: "Checking Rx refill — Alex, DOB 03/12/1990." },
    { speaker: "recipient", text: "Ready for pickup. Open until 8pm, drive-through available." },
    { speaker: "agent", text: "Drive-through confirmed. Thanks." },
  ],
  insurance: [
    { speaker: "agent", text: "Status check on claim #456789, policy POL-78342-B." },
    { speaker: "recipient", text: "Under review. Decision in 7–10 days. No action needed." },
    { speaker: "agent", text: "Got it. Email notification when resolved?" },
    { speaker: "recipient", text: "Correct." },
  ],
  utility: [
    { speaker: "agent", text: "Payment plan request — account UT-29341." },
    { speaker: "recipient", text: "3-payment plan set up. $47.33 × 3, starts the 15th." },
    { speaker: "agent", text: "Confirmed. Email confirmation sent?" },
    { speaker: "recipient", text: "Sent. Balance cleared after 3rd payment." },
  ],
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = (searchParams.get("mode") ?? "calm") as Mode;
  const door = (searchParams.get("door") ?? "doctor") as Door;

  const scripts = mode === "power" ? POWER_SCRIPTS : CALM_SCRIPTS;
  const lines = scripts[door] ?? scripts.doctor;

  return NextResponse.json({ mode, door, lines });
}
