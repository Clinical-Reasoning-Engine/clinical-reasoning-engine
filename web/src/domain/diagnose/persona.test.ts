import { describe, expect, it } from "vitest";

import { chestPressureAtWorkCase as daniel } from "@/data-access/cases/synthetic/chest-pressure-at-work";

import { emptyAttempt, examine, type Attempt } from "./attempt";
import { gradeAttempt } from "./grade";
import { askPatient } from "./history";
import { inHisWords, moodOf } from "./persona";

const persona = daniel.persona!;

/** An attempt where the student said these things, one after another. */
function after(...questions: string[]): Attempt {
  return questions.reduce((a, question) => {
    const r = askPatient(daniel.history, question);
    return { ...a, asked: [...a.asked, { question, replies: [{ text: r.text, speaker: r.speaker, itemId: r.matched ? r.item.id : null }] }] };
  }, emptyAttempt(daniel.id));
}

describe("Daniel", () => {
  it.each([
    ["That must be scary. We're here to help.", "kindness"],
    ["I'm sorry to hear that", "kindness"],
    ["Don't worry, you're in good hands", "kindness"],
    ["What worries you most?", "worries"],
    ["Are you scared?", "worries"],
    ["What do you think is going on?", "ideas"],
    ["What are you hoping for today?", "wishes"],
    ["Is there anyone we can call for you? Your wife?", "wishes"],
    ["Is it okay if I examine you?", "permission"],
    ["Can I listen to your heart?", "permission"],
    // A medical question with a polite word in it is still a medical question.
    ["Sorry, when did it start?", "onset"],
    ["Do you think anything makes it worse?", "provoking"],
  ])("understands %s", (question, id) => {
    const reply = askPatient(daniel.history, question);
    expect(reply.matched && reply.item.id).toBe(id);
  });

  it("calms down when the student is kind or asks about his worries, not for other questions", () => {
    expect(moodOf(persona, after("Do you smoke?", "Any allergies?"))).toBe("worried");
    expect(moodOf(persona, after("Do you smoke?", "I'm sorry to hear that"))).toBe("calmer");
    expect(moodOf(persona, after("What worries you?"))).toBe("calmer");
  });

  it("notices when he is asked the same thing again, and still gives the same answer", () => {
    const reply = askPatient(daniel.history, "Do you smoke?");
    const say = (a: Attempt) => inHisWords(persona, a, reply);
    expect(say(after())).toBe(reply.text);
    expect(say(after("Do you smoke?"))).toBe(`Like I said: ${reply.text}`);
    expect(say(after("Do you smoke?", "Do you smoke?"))).toBe(`Same as I told you, doc. ${reply.text}`);
    expect(inHisWords(undefined, after("Do you smoke?"), reply)).toBe(reply.text);
  });
});

describe("feedback that doesn't count", () => {
  const submission = { differentials: ["NSTEMI", "Pericarditis", "Aortic dissection"] as [string, string, string], supportingFindings: "", planNote: "", submittedAt: "" };

  it("leaves the score alone", async () => {
    const plain = { ...after("Do you smoke?"), submission };
    const thorough = { ...after("Do you smoke?", "I'm sorry to hear that", "Any fever?"), submission };
    const examined = daniel.exam!.items.reduce((a, e) => examine(a, e.id), thorough as Attempt);
    expect((await gradeAttempt(daniel, examined)).total).toBe((await gradeAttempt(daniel, plain)).total);
  });

  it("shows what was examined, ruled out and said, and what was missed", async () => {
    const a = { ...examine(examine(after("Any leg swelling?", "I'm sorry to hear that"), "lung-sounds"), "belly"), submission };
    const { exam, ruledOut, manner } = await gradeAttempt(daniel, a);
    expect(exam!.done.map((e) => e.id)).toEqual(["lung-sounds", "belly"]);
    expect(exam!.missed.map((e) => e.id)).toContain("arm-pressures");
    // Only key maneuvers are worth mentioning when skipped.
    expect(exam!.missed.map((e) => e.id)).not.toContain("apex");
    expect(ruledOut.filter((r) => r.asked).map((r) => r.label)).toEqual(["Leg swelling"]);
    expect(manner.filter((m) => m.done).map((m) => m.label)).toEqual(["Said something kind"]);
  });
});
