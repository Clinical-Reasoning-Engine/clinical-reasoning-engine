"""Are the model's questions any good on our own 20 patients?

    python question_check.py     needs the real dataset in ml/data/

Two checks:
1. ORDER. Each patient can only answer the questions in their case. Does asking them in the model's order find the
   right diagnosis sooner than a random order, or the order we wrote them in?
2. DIRECTION. Ask one question alone. Does the answer move the model toward the right diagnosis, or away from it?
   The app would say "this question would have helped you most", so a wrong direction would teach something wrong.

Our cases are only scored, never trained on. The report is saved in ml/out/question_check.json.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np

from messy import make_messy
from messy_cases import MESSY_CASES
from model import DiagnosisModel
from our_cases import CASES, Case
from patients import load, question_texts
from score_cases import to_row

HERE = Path(__file__).resolve().parent
ASKED = [3, 5, 8]
RANDOM_ORDERS = 200


class Interview:
    """One patient, and what the model believes after any set of questions."""

    def __init__(self, model: DiagnosisModel, case: Case, findings: list[str], conditions: list[str]):
        self.model, self.case = model, case
        self.row, never_seen = to_row(case, findings)
        # An answer no training patient ever gave can't be used, the same as in score_cases.py.
        self.questions = [q for q, found in case.known.items() if not found or not set(found) <= set(never_seen)]
        self.truth = conditions.index(case.diagnosis)

    def believes(self, asked: set[str]) -> np.ndarray:
        return self.model.predict(self.row, self.model.known(asked))[0]

    def model_order(self) -> list[str]:
        asked: list[str] = []
        while len(asked) < len(self.questions):
            ranked = self.model.best_questions(self.believes(set(asked)), set(asked), top=len(self.model.questions))
            asked.append(next(q for q, _ in ranked if q in self.questions))
        return asked

    def result(self, order: list[str]) -> dict[int, tuple[bool, bool]]:
        """After 3, 5 and 8 questions: is the right diagnosis first, and is it in the top 3?"""
        place = {k: int((np.argsort(-self.believes(set(order[:k]))) == self.truth).argmax()) for k in ASKED}
        return {k: (p == 0, p < 3) for k, p in place.items()}

    def direction(self) -> list[tuple[str, float]]:
        """For each question alone: how many times more (or less) likely the right diagnosis became."""
        before = self.believes(set())[self.truth]
        return [(q, float(self.believes({q})[self.truth] / before)) for q in self.questions]


def order_check(interviews: list[Interview], rng: np.random.Generator) -> dict:
    def total(results: list[dict]) -> dict[int, dict[str, float]]:
        scale = len(interviews) / len(results)  # random orders are averaged, so they count as one interview each
        return {
            k: {"right": sum(r[k][0] for r in results) * scale, "top3": sum(r[k][1] for r in results) * scale}
            for k in ASKED
        }

    return {
        "patients": len(interviews),
        "random order": total(
            [i.result(list(rng.permutation(i.questions))) for i in interviews for _ in range(RANDOM_ORDERS)]
        ),
        "the order we wrote": total([i.result(i.questions) for i in interviews]),
        "the model's order": total([i.result(i.model_order()) for i in interviews]),
    }


def direction_check(interviews: list[Interview], texts: dict[str, str]) -> dict:
    patients = {}
    toward = away = 0
    for i in interviews:
        moves = sorted(i.direction(), key=lambda m: -m[1])
        toward += sum(times > 1 for _, times in moves)
        away += sum(times < 1 for _, times in moves)

        def describe(move: tuple[str, float], case: Case = i.case) -> dict:
            question, times = move
            return {
                "code": question,
                "question": texts[question],
                "answer": "no"
                if not case.known[question]
                else "yes"
                if case.known[question] == [question]
                else "other",
                "times": round(times, 3),
            }

        patients[i.case.name] = {
            "truth": i.case.diagnosis,
            "helped most": [describe(m) for m in moves[:2]],
            "misled most": [describe(m) for m in moves[::-1][:2] if m[1] < 1],
        }
    return {"toward": toward, "away": away, "patients": patients}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=HERE / "data")
    parser.add_argument("--patients", type=int, default=50_000)
    args = parser.parse_args()

    train = load(args.data, "train", limit=args.patients)
    texts = question_texts(args.data)
    messy_train, known = make_messy(train, seed=1)
    n = len(train.conditions)
    models = {
        "lesson 1 model": DiagnosisModel.fit(train.X, train.y, n, train.questions),
        "messy training": DiagnosisModel.fit(messy_train.X, messy_train.y, n, train.questions, known),
    }
    report = {}
    for name, model in models.items():
        print(f"\n=== {name}")
        report[name] = {}
        for group, cases in {"tidy 10": CASES, "messy 10": MESSY_CASES}.items():
            interviews = [Interview(model, c, train.findings, train.conditions) for c in cases]
            order = order_check(interviews, np.random.default_rng(7))
            direction = direction_check(interviews, texts)
            report[name][group] = {"order": order, "direction": direction}
            print(f"\n{group}: right diagnosis first (in top 3), out of {len(cases)}, after {ASKED} questions")
            for how in ("random order", "the order we wrote", "the model's order"):
                print(f"   {how:20}", "  ".join(f"{v['right']:.1f} ({v['top3']:.1f})" for v in order[how].values()))
            print(f"   answers that moved toward the right diagnosis: {direction['toward']}, away: {direction['away']}")
            for patient, d in direction["patients"].items():
                print(f"   {patient} ({d['truth']})")
                for label in ("helped most", "misled most"):
                    for m in d[label]:
                        print(f"      {label}: x{m['times']:<8} {m['code']} {m['question'][:70]} -> {m['answer']}")

    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "question_check.json").write_text(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
