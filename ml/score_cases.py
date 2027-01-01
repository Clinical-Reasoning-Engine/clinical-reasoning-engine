"""Runs the model on our own test cases and reports how many it gets right, and how sure it was.

    python score_cases.py     needs the real dataset in ml/data/

Trains on DDXPlus training patients only. Our cases are never trained on.
The report is printed and saved in ml/out/our_cases.json.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from scipy import sparse

import labs
from model import DiagnosisModel
from our_cases import CASES, Case
from patients import VALUE, age_band, load

HERE = Path(__file__).resolve().parent


def to_row(case: Case, findings: list[str]) -> tuple[sparse.csr_matrix, list[str]]:
    """The patient as a row of 0s and 1s, plus any findings no training patient ever had."""
    column = {f: i for i, f in enumerate(findings)}
    has = [age_band(case.age), f"SEX{VALUE}{case.sex}", *(f for found in case.known.values() for f in found)]
    row = np.zeros((1, len(findings)))
    row[0, [column[f] for f in has if f in column]] = 1
    return sparse.csr_matrix(row), [f for f in has if f not in column]


def score(
    model: DiagnosisModel, cases: list[Case], findings: list[str], conditions: list[str], with_labs: bool = False
) -> dict:
    results = []
    for case in cases:
        row, never_seen = to_row(case, findings)
        # Only what was asked counts. Everything else is unknown, not "no". If the model has never seen any of a
        # patient's answers to a question, that question is unknown too: dropping the answer would turn it into a "no".
        lost = {q for q, found in case.known.items() if found and set(found) <= set(never_seen)}
        chances = model.predict(row, model.known(set(case.known) - lost))[0]
        if with_labs and case.name in labs.TROPONIN:
            chances = labs.update(chances, labs.TROPONIN[case.name], conditions)
        order = np.argsort(-chances)
        truth = conditions.index(case.diagnosis)
        results.append(
            {
                "patient": case.name,
                "truth": case.diagnosis,
                "guess": conditions[order[0]],
                "right": bool(order[0] == truth),
                "how_sure": float(chances[order[0]]),
                "chance_given_to_truth": float(chances[truth]),
                "place_of_truth": int(np.where(order == truth)[0][0]) + 1,
                "top3": [(conditions[i], float(chances[i])) for i in order[:3]],
                "never_seen_in_training": never_seen,
            }
        )
    return {
        "cases": len(results),
        "right": sum(r["right"] for r in results),
        "right_in_top3": sum(r["place_of_truth"] <= 3 for r in results),
        "average_confidence": float(np.mean([r["how_sure"] for r in results])),
        "results": results,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=HERE / "data")
    parser.add_argument("--patients", type=int, default=50_000)
    args = parser.parse_args()
    train = load(args.data, "train", limit=args.patients)
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)
    report = {"training_patients": len(train.y), **score(model, CASES, train.findings, train.conditions)}

    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "our_cases.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
