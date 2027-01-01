"""Trains the diagnosis model, compares it with simpler ideas, and writes a report.

    python train.py                     the real dataset, in ml/data/
    python train.py --made-up           made-up patients, no download needed
    python train.py --patients 200000   use more training patients (default 50,000)
    python train.py --final             score on the test set. Once, at the very end.

The report goes to ml/out/, which git ignores.
"""

from __future__ import annotations

import argparse
import json
import tempfile
from pathlib import Path

import numpy as np
from sklearn.linear_model import SGDClassifier

import made_up
from model import DiagnosisModel
from patients import ALWAYS_KNOWN, Patients, load, question_texts

HERE = Path(__file__).resolve().parent
SEED = 7
QUESTIONS_ASKED = [3, 5, 10, 20]


def top(chances: np.ndarray, y: np.ndarray, k: int) -> float:
    """How often the right condition is among the k most likely."""
    best = np.argsort(-chances, axis=1)[:, :k]
    return float((best == y[:, None]).any(axis=1).mean())


def summarize(chances: np.ndarray, y: np.ndarray) -> dict[str, float]:
    return {
        "top1": round(top(chances, y, 1), 4),
        "top3": round(top(chances, y, 3), 4),
        # If this is well above top1, the model is too sure of itself.
        "average_confidence": round(float(chances.max(axis=1).mean()), 4),
    }


def compare(train: Patients, held_out: Patients, model: DiagnosisModel) -> dict[str, dict[str, float]]:
    """Every answer known. The model has to beat the baselines to be worth having."""
    common = np.tile(np.exp(model.log_prior), (len(held_out.y), 1))
    logistic = SGDClassifier(loss="log_loss", random_state=SEED, max_iter=200).fit(train.X, train.y)
    guesses = np.zeros((len(held_out.y), len(train.conditions)))
    guesses[:, logistic.classes_] = logistic.predict_proba(held_out.X)
    return {
        "always guess the most common": summarize(common, held_out.y),
        "logistic regression": summarize(guesses, held_out.y),
        "our naive Bayes": summarize(model.predict(held_out.X), held_out.y),
    }


def interview(
    model: DiagnosisModel, held_out: Patients, n: int, rng: np.random.Generator
) -> dict[str, dict[int, float]]:
    """Plays interviews: does asking the model's best question beat asking at random?

    This is the test that matters for us, because a student never knows every answer.
    """
    askable = sorted(set(model.questions) - set(ALWAYS_KNOWN))
    steps = [k for k in QUESTIONS_ASKED if k <= len(askable)]
    picked = rng.choice(len(held_out.y), size=min(n, len(held_out.y)), replace=False)
    right = {"random questions": dict.fromkeys(steps, 0), "the model's best question": dict.fromkeys(steps, 0)}
    for i in picked:
        patient, truth = held_out.X[int(i)], held_out.y[i]
        for how, score in right.items():
            order = list(rng.permutation(askable))
            asked: set[str] = set()
            chances = model.predict(patient, model.known(asked))[0]
            for k in range(1, max(steps) + 1):
                asked.add(
                    order[k - 1] if how == "random questions" else model.best_questions(chances, asked, top=1)[0][0]
                )
                chances = model.predict(patient, model.known(asked))[0]
                if k in score:
                    score[k] += int(chances.argmax() == truth)
    return {how: {k: round(v / len(picked), 4) for k, v in score.items()} for how, score in right.items()}


def mix_ups(chances: np.ndarray, held_out: Patients, n: int = 5) -> list[dict]:
    """The conditions the model confuses most often."""
    guess = chances.argmax(axis=1)
    wrong = guess != held_out.y
    pairs, counts = np.unique(np.stack([held_out.y[wrong], guess[wrong]]), axis=1, return_counts=True)
    order = np.argsort(-counts)[:n]
    names = held_out.conditions
    return [{"really": names[pairs[0, i]], "guessed": names[pairs[1, i]], "patients": int(counts[i])} for i in order]


def run(folder: Path, patients: int, interviews: int, final: bool = False) -> dict:
    train = load(folder, "train", limit=patients)
    # Look at "validate" while trying things out. "test" stays untouched until the end: peeking at it
    # and then changing the model would make the final number look better than it is.
    split = "test" if final else "validate"
    held_out = load(folder, split, limit=patients, like=train)
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)

    rng = np.random.default_rng(SEED)
    texts = question_texts(folder)
    start = np.exp(model.log_prior)
    return {
        "scored_on": split,
        "training_patients": len(train.y),
        "held_out_patients": len(held_out.y),
        "conditions": len(train.conditions),
        "findings": len(train.findings),
        "every_answer_known": compare(train, held_out, model),
        "only_some_questions_asked": {
            "interviews": min(interviews, len(held_out.y)),
            **interview(model, held_out, interviews, rng),
        },
        "most_useful_first_questions": [
            {"question": texts.get(q, q), "bits": round(bits, 3)}
            for q, bits in model.best_questions(start, set(), top=5)
        ],
        "most_common_mix_ups": mix_ups(model.predict(held_out.X), held_out),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=HERE / "data")
    parser.add_argument("--patients", type=int, default=50_000)
    parser.add_argument("--interviews", type=int, default=1000)
    parser.add_argument("--made-up", action="store_true")
    parser.add_argument("--final", action="store_true")
    args = parser.parse_args()

    if args.made_up:
        with tempfile.TemporaryDirectory() as tmp:
            made_up.write(Path(tmp))
            report = {"made_up_patients": True, **run(Path(tmp), args.patients, args.interviews, args.final)}
    else:
        report = run(args.data, args.patients, args.interviews, args.final)

    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
