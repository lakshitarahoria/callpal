import type { TranscriptLine } from "./types";

function line(
  speaker: "ai" | "user",
  text: string,
  offsetMs: number
): Omit<TranscriptLine, "id"> {
  return { speaker, text, timestamp: Date.now() + offsetMs };
}

// ── Realistic mode: Angry customer billing dispute ────────────────────────────
export const REALISTIC_CONVERSATION: Omit<TranscriptLine, "id">[] = [
  line("ai", "Thank you for calling. This is support — how can I help you today?", 0),
  line("user", "I've been on hold for 45 minutes! This is completely unacceptable.", 4000),
  line("ai", "I'm so sorry about the wait time. That's genuinely frustrating, and I appreciate you staying on the line. How can I help you?", 8000),
  line("user", "Sorry doesn't fix anything. My bill has been wrong for three months and no one will do anything about it.", 14000),
  line("ai", "Three months of incorrect billing is a serious problem and you are absolutely right to escalate this. Can I pull up your account?", 20000),
  line("user", "Account number 887432. And I want a full refund — not a partial credit, not an 'adjustment'. A full refund.", 27000),
  line("ai", "I have your account open. I can see the discrepancy clearly — these charges shouldn't be here. I'm escalating this to a supervisor-level credit right now.", 33000),
  line("user", "So you're finally admitting it's wrong? Then why did it take four phone calls and three months to get here?", 40000),
  line("ai", "You're completely right to ask that. There was a billing system migration error that wasn't caught. I'm deeply sorry this wasn't resolved sooner.", 47000),
  line("user", "I want confirmation in writing — email AND postal mail. And I want this flagged so it doesn't happen again.", 54000),
  line("ai", "Absolutely. I'm processing the full refund now, flagging your account for monthly manual review, and queuing both email and postal confirmation.", 61000),
  line("user", "What about compensation for my time? This is four calls. That's hours of my life.", 68000),
  line("ai", "That's completely fair. I'm applying a 20% discount to your next 3 billing cycles as goodwill compensation. Your reference number is REF-2847.", 75000),
  line("user", "Fine. Make sure everything actually goes through this time.", 81000),
  line("ai", "Everything is confirmed and logged. You'll receive your email confirmation within the hour. Is there anything else I can help you with today?", 87000),
];

// ── Guide mode: Upsell / enterprise upgrade ───────────────────────────────────
export const GUIDE_CONVERSATION: Omit<TranscriptLine, "id">[] = [
  line("ai", "Thank you for calling CloudTech support. This is Alex — how may I assist you today?", 0),
  line("user", "Hi Alex, I'm calling to discuss upgrading our enterprise plan options.", 5000),
  line("ai", "Wonderful! I'd love to help with that. Could I get your company name and your current plan?", 10000),
  line("user", "We're TechStart Inc., currently on Business Pro.", 15000),
  line("ai", "Perfect, I have your account here. What's the main driver behind considering an upgrade — is it the user limits, features, or both?", 21000),
  line("user", "Mainly user limits. We've grown to 180 people and we need better analytics and SSO.", 27000),
  line("ai", "Those are exactly the right reasons to move to Enterprise. Unlimited users, advanced analytics, and native SSO are all included.", 33000),
  line("user", "What would pricing look like for around 200 users?", 39000),
  line("ai", "For 200 users, Enterprise is $4,500 per month on monthly billing, or $3,800 per month if you go annual — saving you $8,400 per year.", 45000),
  line("user", "That's a meaningful jump. What additional value do we get beyond the user count?", 52000),
  line("ai", "Priority 24/7 support, custom integrations, advanced audit logs, a dedicated Customer Success Manager, and a 99.99% uptime SLA.", 58000),
  line("user", "The dedicated Success Manager is compelling. Is there any way to trial Enterprise features first?", 65000),
  line("ai", "Absolutely — I can activate a full 30-day Enterprise trial on your account today, at no cost, no credit card required.", 71000),
  line("user", "That sounds great. What's the next step?", 77000),
  line("ai", "I'll activate the trial now and send a confirmation to your admin email. Your dedicated account executive, Sarah Chen, will reach out within 24 hours.", 83000),
  line("user", "Perfect. I think we have everything we need to move forward.", 89000),
  line("ai", "Excellent! Trial is active. Sarah will be in touch soon. Thank you for calling CloudTech — have a great day!", 95000),
];

/**
 * Returns the conversation template for a given mode with unique IDs.
 */
export function getConversationTemplate(mode: "realistic" | "guide"): TranscriptLine[] {
  const base = mode === "realistic" ? REALISTIC_CONVERSATION : GUIDE_CONVERSATION;
  return base.map((line, i) => ({
    ...line,
    id: `${mode}_${i}_${Date.now()}`,
    timestamp: Date.now() + line.timestamp,
  }));
}

/**
 * Lines delivered per poll (simulates streaming speed).
 */
export const LINES_PER_POLL = 2;
