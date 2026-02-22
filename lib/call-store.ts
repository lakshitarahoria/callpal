/**
 * Server-side in-memory call store.
 * Uses global to survive Next.js HMR reloads in dev.
 */
import type { TranscriptLine } from "./types";
import type { CallMode } from "./types";

export interface CallData {
  callId: string;
  mode: CallMode;
  status: "calling" | "ended";
  startTime: number;
  endTime?: number;
  scenario?: string;
  guide?: string;
  /** All lines for this call, generated at start */
  allLines: TranscriptLine[];
  /** How many lines have been delivered to the client */
  deliveredCount: number;
}

declare global {
  // eslint-disable-next-line no-var
  var _callStore: Map<string, CallData> | undefined;
}

export const callStore: Map<string, CallData> =
  global._callStore ?? (global._callStore = new Map<string, CallData>());
