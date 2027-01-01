"""Three changes to the model, one at a time, each tested on the same patients.

    python improve.py     needs the real dataset in ml/data/

1. the model from lesson 1
2. + trained on messy answers (messy.py)
3. + calibrated, so it's less overconfident (calibrate.py)
4. + troponin, for our own cases only, because the dataset has no lab results (labs.py)

Our cases are only scored. Training uses "train", calibration uses half of "validate", and the other half is for
checking. The report is saved in ml/out/improve.json.
"""

from __future__ import annotations

import argparse
import json
from dataclasses import replace
from pathlib import Path

import numpy as np

from calibrate import calibrate, confidence_gap, surprise
from messy import make_messy
from messy_cases import MESSY_CASES
from model import DiagnosisModel
from our_cases import CASES
from patients import Patients, load
from score_cases import score
from train import top

HERE = Path(__file__).resolve().parent


def part(patients: Patients, rows: slice) -> Patients:
    return replace(patients, X=patients.X[rows], y=patients.y[rows])


def on_dataset(model: DiagnosisModel, patients: Patients, known: np.ndarray | None = None) -> dict[str, float]:
    chances = model.predict(patients.X, known)
    wrong = chances.argmax(axis=1) != patients.y
    return {
        "right": round(top(chances, patients.y, 1), 4),
        "average_confidence": round(float(chances.max(axis=1).mean()), 4),
        "confidence_gap": round(confidence_gap(chances, patients.y), 4),
        "surprise": round(surprise(chances, patients.y), 4),
        "how_sure_when_wrong": round(float(chances[wrong].max(axis=1).mean()), 4),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=HERE / "data")
    parser.add_argument("--patients", type=int, default=50_000)
    args = parser.parse_args()

    train = load(args.data, "train", limit=args.patients)
    held_out = load(args.data, "validate", limit=args.patients, like=train)
    half = len(held_out.y) // 2
    for_calibration, for_checking = part(held_out, slice(0, half)), part(held_out, slice(half, None))
    messy_train, train_known = make_messy(train, seed=1)
    messy_calibration, calibration_known = make_messy(for_calibration, seed=2)
    checks = {
        "tidy patients": (for_checking, None),
        "messy patients": make_messy(for_checking, seed=3),
        "twice as messy": make_messy(for_checking, seed=4, amount=2),
    }

    n, questions = len(train.conditions), train.questions
    first = DiagnosisModel.fit(train.X, train.y, n, questions)
    messy = DiagnosisModel.fit(messy_train.X, messy_train.y, n, questions, train_known)
    calibrated = calibrate(messy, messy_calibration.X, messy_calibration.y, calibration_known)
    steps = {
        "1 lesson 1 model": (first, False),
        "2 + messy training": (messy, False),
        "3 + calibrated": (calibrated, False),
        "4 + troponin": (calibrated, True),
    }
    report = {"training_patients": len(train.y), "temperature": calibrated.temperature, "steps": {}}
    for name, (model, with_labs) in steps.items():
        report["steps"][name] = {
            "dataset": {check: on_dataset(model, p, known) for check, (p, known) in checks.items()},
            "our first 10": score(model, CASES, train.findings, train.conditions, with_labs),
            "our messy 10": score(model, MESSY_CASES, train.findings, train.conditions, with_labs),
        }
    # Is it the messy training that helps with troponin, or troponin alone?
    report["lesson 1 model + troponin"] = {
        "our first 10": score(first, CASES, train.findings, train.conditions, True),
        "our messy 10": score(first, MESSY_CASES, train.findings, train.conditions, True),
    }

    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "improve.json").write_text(json.dumps(report, indent=2))
    print(f"Temperature: {report['temperature']}")
    for name, step in report["steps"].items():
        print(f"\n{name}")
        for check, numbers in step["dataset"].items():
            print(f"   {check}: {numbers}")
        for cases in ("our first 10", "our messy 10"):
            s = step[cases]
            print(f"   {cases}: {s['right']} right, {s['right_in_top3']} in top 3, {s['average_confidence']:.0%} sure")
            for r in s["results"]:
                guesses = ", ".join(f"{condition} {chance:.1%}" for condition, chance in r["top3"])
                print(f"      {'ok ' if r['right'] else 'NO '} {r['patient']} ({r['truth']}): {guesses}")


if __name__ == "__main__":
    main()
