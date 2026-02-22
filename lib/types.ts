export interface UserProfile {
  name: string;
  phoneNumber: string;
}

export type CallMode = "realistic" | "guide";

export interface CallState {
  callId: string;
  mode: CallMode;
  status: "idle" | "calling" | "ended";
  startTime: number;
  endTime?: number;
  scenario?: string;
  guide?: string;
}

export interface TranscriptLine {
  id: string;
  speaker: "user" | "ai";
  text: string;
  timestamp: number;
}

export interface Transcript {
  callId: string;
  lines: TranscriptLine[];
  complete: boolean;
}

export interface CallMetadata {
  callId: string;
  mode: CallMode;
  startTime: number;
  endTime?: number;
  duration?: number;
}

export interface SavedTranscript {
  callId: string;
  mode: CallMode;
  lines: TranscriptLine[];
  metadata: CallMetadata;
}

// API response shapes
export interface StartCallResponse {
  callId: string;
  status: "calling";
}

export interface StatusResponse {
  status: "calling" | "ended";
  newLines: TranscriptLine[];
  deliveredCount: number;
  hasMore: boolean;
}

export interface EndCallResponse {
  status: "ended";
  endTime: number;
}

export interface FullTranscriptResponse {
  callId: string;
  lines: TranscriptLine[];
  metadata: CallMetadata;
}
