"""Shows what the model thinks of Daniel Ortiz after each thing he says.

    python daniel.py          needs the real dataset in ml/data/

His answers come from his case file (web/src/data-access/cases/synthetic/chest-pressure-at-work.ts),
matched by hand to DDXPlus questions. The matches are ours and nobody medical has checked them.
This is a look at how the model reasons. The app doesn't use it.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from scipy import sparse

from model import DiagnosisModel
from patients import load, question_texts

AGE, SEX = "AGE_@_45+", "SEX_@_M"

# What the student asks, then what we learn: question -> the findings he has (empty means "no").
ANSWERS: list[tuple[str, dict[str, list[str]]]] = [
    ("Are you in pain?", {"E_53": ["E_53"]}),
    ("Where is it?", {"E_55": ["E_55_@_V_29", "E_55_@_V_101"]}),  # lower and upper chest
    ("What does it feel like?", {"E_54": ["E_54_@_V_183"]}),  # heavy
    ("Does it go anywhere?", {"E_57": ["E_57_@_V_31", "E_57_@_V_163"]}),  # left upper arm, under the jaw
    ("Sweating, nausea, short of breath?", {"E_50": ["E_50"], "E_148": ["E_148"], "E_66": ["E_66"]}),
    ("Does rest help? Did it get worse lately?", {"E_218": [], "E_14": ["E_14"], "E_13": ["E_13"]}),
    ("Worse when you breathe in or move?", {"E_220": [], "E_216": []}),
    ("Any medical conditions?", {"E_104": ["E_104"], "E_69": ["E_69"], "E_71": ["E_71"], "E_105": []}),
    ("Do you smoke? Any drugs?", {"E_79": ["E_79"], "E_62": []}),
    ("Fever? Swelling? Long trips? Bed rest?", {"E_91": [], "E_151": [], "E_204": [], "E_110": []}),
]


def walk_through(model: DiagnosisModel, findings: list[str], conditions: list[str]) -> list[dict]:
    """The model's three best guesses, and the question it would ask next, after every answer."""
    column = {f: i for i, f in enumerate(findings)}
    row = np.zeros((1, len(findings)))
    row[0, [column[AGE], column[SEX]]] = 1
    asked: set[str] = set()
    steps = []
    for said, learned in [("(only his age and sex)", {}), *ANSWERS]:
        for question, found in learned.items():
            asked.add(question)
            row[0, [column[f] for f in found]] = 1
        chances = model.predict(sparse.csr_matrix(row), model.known(asked))[0]
        best = np.argsort(-chances)[:3]
        steps.append(
            {
                "after": said,
                "guesses": [(conditions[i], float(chances[i])) for i in best],
                "ask_next": model.best_questions(chances, asked, top=1)[0][0],
            }
        )
    return steps


def percent(chance: float) -> str:
    """Never prints 100% or 0%: the model is never truly certain."""
    return "over 99%" if chance > 0.99 else "under 1%" if chance < 0.01 else f"{chance:.0%}"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=Path(__file__).resolve().parent / "data")
    parser.add_argument("--patients", type=int, default=50_000)
    args = parser.parse_args()
    train = load(args.data, "train", limit=args.patients)
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)
    texts = question_texts(args.data)
    for step in walk_through(model, train.findings, train.conditions):
        print(f"\n{step['after']}")
        print("   " + ", ".join(f"{name} {percent(chance)}" for name, chance in step["guesses"]))
        print(f"   would ask next: {texts.get(step['ask_next'], step['ask_next'])}")


if __name__ == "__main__":
    main()
