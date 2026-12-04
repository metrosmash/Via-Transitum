/** Session loop: observe -> feedback (one signal) -> observe (restart). */

import type { FeedbackCase } from "./feedbackDirector.js";

export type SessionPhase = "observe" | "feedback";

export type Session = {
  phase: SessionPhase;
  lastCase: FeedbackCase | null;
  onSignalAccepted: (feedbackCase: FeedbackCase) => SessionPhase;
  restart: () => void;
};

export function createSession(): Session {
  const session: Session = {
    phase: "observe",
    lastCase: null,
    onSignalAccepted: (feedbackCase: FeedbackCase): SessionPhase => {
      if (session.phase !== "observe") {
        return session.phase;
      }
      session.phase = "feedback";
      session.lastCase = feedbackCase;
      return session.phase;
    },
    restart: (): void => {
      session.phase = "observe";
      session.lastCase = null;
    },
  };
  return session;
}
