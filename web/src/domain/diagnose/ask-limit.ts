// How many questions one student may send to the AI patient. Groq's free tier
// is small and shared by everyone, so nobody gets to use all of it.

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** Above this many students, forget the ones who haven't asked anything for a day. */
const TIDY_ABOVE = 1_000;

export function createAskLimit({ perMinute, perDay }: { perMinute: number; perDay: number }) {
  /** When each student asked, over the last day. */
  const askedAt = new Map<string, number[]>();

  return {
    /** True, and counted, if this student may ask now. A refused question isn't counted. */
    allow(student: string, now = Date.now()): boolean {
      const today = (askedAt.get(student) ?? []).filter((t) => now - t < DAY);
      const lastMinute = today.filter((t) => now - t < MINUTE);
      if (today.length >= perDay || lastMinute.length >= perMinute) return false;
      askedAt.set(student, [...today, now]);
      if (askedAt.size > TIDY_ABOVE) {
        for (const [id, times] of askedAt) if (now - times[times.length - 1] >= DAY) askedAt.delete(id);
      }
      return true;
    },
  };
}
