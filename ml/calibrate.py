"""Makes the model as sure as it deserves to be.

A model is calibrated when "90% sure" turns out right 90% of the time. Temperature scaling divides the
model's scores by one number. Above 1, every guess gets less sure. The guesses themselves don't change.
The number is learned from dataset patients the model wasn't trained on, never from our own cases.
"""

from __future__ import annotations

from dataclasses import replace

import numpy as np
from scipy import sparse

from model import DiagnosisModel

TEMPERATURES = np.round(np.arange(0.5, 5.01, 0.05), 2)


def surprise(chances: np.ndarray, y: np.ndarray) -> float:
    """Log loss: how surprised the model is by the right answers. Being sure and wrong costs the most."""
    return float(-np.log(np.clip(chances[np.arange(len(y)), y], 1e-15, 1)).mean())


def calibrate(model: DiagnosisModel, X: sparse.csr_matrix, y: np.ndarray, known: np.ndarray) -> DiagnosisModel:
    """The same model with the temperature that gives the least surprise on these patients."""
    log_chances = np.log(np.clip(replace(model, temperature=1.0).predict(X, known), 1e-300, 1))

    def after(t: float) -> float:
        scaled = np.exp(log_chances / t)
        return surprise(scaled / scaled.sum(axis=1, keepdims=True), y)

    return replace(model, temperature=float(min(TEMPERATURES, key=after)))


def confidence_gap(chances: np.ndarray, y: np.ndarray, groups: int = 10) -> float:
    """Average distance between how sure it was and how often it was right. 0 is perfect."""
    sure, right = chances.max(axis=1), chances.argmax(axis=1) == y
    group = np.minimum((sure * groups).astype(int), groups - 1)
    return float(
        sum(abs(sure[group == g].mean() - right[group == g].mean()) * (group == g).mean() for g in np.unique(group))
    )
