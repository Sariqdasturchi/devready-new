import type { Submission } from "../types/type";

/** Kod bali: AI yoki mentor bahosi (hali tekshirilmagan bo'lsa — null) */
export function codeScore(s: Submission): number | null {
  if (typeof s.mentorFeedback?.score === "number" && ["approved", "rejected"].includes(s.status)) return s.mentorFeedback.score;
  if (typeof s.aiFeedback?.score === "number" && !s.aiFeedback?.error) return s.aiFeedback.score;
  if (["approved", "rejected"].includes(s.status) && s.reviewScore) return s.reviewScore;
  return null;
}

