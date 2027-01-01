"""A diagnosis model small enough to explain on a whiteboard: naive Bayes.

Training is counting. For every condition, how often does each finding show up?
To diagnose, start from how common each condition is, then multiply by how well
each answer fits it. Adding logarithms does the multiplying without tiny numbers.

"Naive" because it treats findings as unrelated once you know the condition. That
is wrong (fever and chills go together), so it tends to be too sure of itself.
What we get in return: it works with any subset of answers, which is exactly the
situation of a student halfway through a history.
"""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from scipy import sparse

from patients import ALWAYS_KNOWN


@dataclass
class DiagnosisModel:
    log_prior: np.ndarray  # how common each condition is
    log_yes: np.ndarray  # conditions x findings: log chance of having the finding
    log_no: np.ndarray  # log chance of not having it
    questions: np.ndarray  # the question behind each finding
    temperature: float = 1.0  # above 1 makes the model less sure of itself. See calibrate.py

    @classmethod
    def fit(
        cls,
        X: sparse.csr_matrix,
        y: np.ndarray,
        n_conditions: int,
        questions: list[str],
        known: np.ndarray | None = None,
    ) -> DiagnosisModel:
        """`known` (patients x findings) says which answers each patient gave. Left out, they answered everything."""
        patients = np.bincount(y, minlength=n_conditions).astype(float)
        with_finding = np.vstack([np.asarray(X[y == c].sum(axis=0)).ravel() for c in range(n_conditions)])
        answered = patients[:, None]
        if known is not None:
            answered = np.vstack([known[y == c].sum(axis=0) for c in range(n_conditions)])
        # Add one patient with and one without each finding, so "never seen" doesn't become "impossible".
        chance = (with_finding + 1) / (answered + 2)
        prior = (patients + 1) / (patients.sum() + n_conditions)
        return cls(np.log(prior), np.log(chance), np.log1p(-chance), np.array(questions))

    def known(self, asked: set[str]) -> np.ndarray:
        """Which columns we know the answer to, once these questions were asked."""
        return np.isin(self.questions, [*asked, *ALWAYS_KNOWN])

    def predict(self, X: sparse.csr_matrix, known: np.ndarray | None = None) -> np.ndarray:
        """Chance of each condition, per patient. Columns we don't know about are left out, not counted as "no".

        `known` is one row for everybody, or one row per patient.
        """
        if known is None:
            known = np.ones(X.shape[1], dtype=bool)
        score = X.multiply(known) @ (self.log_yes - self.log_no).T + known @ self.log_no.T + self.log_prior
        return _to_chances(score / self.temperature)

    def best_questions(self, chances: np.ndarray, asked: set[str], top: int = 3) -> list[tuple[str, float]]:
        """The questions expected to clear up the most doubt, with how much (in bits).

        For each finding: imagine a yes and a no, see how sure we'd be after each, and
        weigh the two by how likely they are. A question with several possible answers
        gets the value of its most useful one, which is a simplification.
        """
        yes = np.exp(self.log_yes)
        p_yes = chances @ yes
        doubt_yes = _doubt(_normalize(chances[:, None] * yes))
        doubt_no = _doubt(_normalize(chances[:, None] * (1 - yes)))
        gain = _doubt(chances[:, None])[0] - (p_yes * doubt_yes + (1 - p_yes) * doubt_no)
        gain[self.known(asked)] = -np.inf
        best: dict[str, float] = {}
        for i in np.argsort(-gain):
            if np.isinf(gain[i]) or len(best) == top:
                break
            best.setdefault(str(self.questions[i]), float(gain[i]))
        return list(best.items())


def _to_chances(score: np.ndarray) -> np.ndarray:
    score = score - score.max(axis=1, keepdims=True)
    chances = np.exp(score)
    return chances / chances.sum(axis=1, keepdims=True)


def _normalize(joint: np.ndarray) -> np.ndarray:
    return joint / joint.sum(axis=0, keepdims=True)


def _doubt(chances: np.ndarray) -> np.ndarray:
    """Entropy in bits, per column: 0 when certain, 1 for a coin flip between two conditions."""
    return -(chances * np.log2(np.clip(chances, 1e-12, 1))).sum(axis=0)
