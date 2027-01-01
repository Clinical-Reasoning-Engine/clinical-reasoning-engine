"""Makes dataset patients answer more like real people: they forget, get things wrong, and say "I don't know".

The three rates are our guesses, not measurements. They were set before we saw any results, and not changed after.
"""

from __future__ import annotations

from dataclasses import replace

import numpy as np
from scipy import sparse

from patients import ALWAYS_KNOWN, Patients

FORGETS = 0.10  # a "yes" that comes out as "no"
MISTAKEN = 0.02  # a "no" that comes out as "yes"
UNSURE = 0.15  # "I don't know": the question stays unknown


def make_messy(patients: Patients, seed: int, amount: float = 1.0) -> tuple[Patients, np.ndarray]:
    """The same patients with messier answers, and which answers each of them gave (patients x findings).

    `amount` scales all three rates: 2 means twice as messy.
    """
    rng = np.random.default_rng(seed)
    X = patients.X.toarray() > 0
    n = len(X)
    known = np.ones_like(X)
    columns: dict[str, list[int]] = {}
    for i, question in enumerate(patients.questions):
        columns.setdefault(question, []).append(i)

    for question, cols in columns.items():
        if question in ALWAYS_KNOWN:
            continue
        forgets = rng.random((n, len(cols))) < FORGETS * amount
        mistaken = np.flatnonzero(rng.random(n) < MISTAKEN * amount)
        X[:, cols] &= ~forgets
        # With a list of answers (where does it hurt?), a mistake adds one wrong answer from the list.
        # A mistaken patient who already has that answer stays as they are.
        X[mistaken, rng.choice(cols, size=len(mistaken))] = True
        unsure = rng.random(n) < UNSURE * amount
        known[np.ix_(unsure, cols)] = False
    X &= known
    return replace(patients, X=sparse.csr_matrix(X, dtype=np.float32)), known
