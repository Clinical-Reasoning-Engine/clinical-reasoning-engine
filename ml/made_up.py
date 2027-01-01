"""Made-up patients in the DDXPlus format, for tests and for trying the code without the download.

The conditions and findings have no medical meaning on purpose, so nobody mistakes the
results for something real.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd

CONDITIONS = ["Condition A", "Condition B", "Condition C", "Condition D"]
N_QUESTIONS = 12


def write(folder: Path, sizes: dict[str, int] | None = None, seed: int = 0) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(seed)
    # Each condition has its own typical findings; E_0 is common in all of them and tells you nothing.
    chance = rng.uniform(0.05, 0.25, size=(len(CONDITIONS), N_QUESTIONS))
    for c in range(len(CONDITIONS)):
        chance[c, [1 + 2 * c, 2 + 2 * c]] = 0.85
    chance[:, 0] = 0.9

    evidences = {
        f"E_{q}": {"name": f"E_{q}", "question_en": f"Made-up question {q}?", "data_type": "B", "default_value": 0}
        for q in range(N_QUESTIONS)
    }
    evidences["E_V"] = {"name": "E_V", "question_en": "Made-up place?", "data_type": "C", "default_value": "V_0"}
    (folder / "release_evidences.json").write_text(json.dumps(evidences))

    for split, n in (sizes or {"train": 2000, "validate": 500, "test": 500}).items():
        y = rng.choice(len(CONDITIONS), size=n, p=[0.4, 0.3, 0.2, 0.1])
        rows = []
        for c in y:
            found = [f"E_{q}" for q in range(N_QUESTIONS) if rng.random() < chance[c, q]]
            found.append(f"E_V_@_V_{c if rng.random() < 0.6 else 0}")
            rows.append(
                {
                    "AGE": int(rng.integers(1, 95)),
                    "SEX": rng.choice(["M", "F"]),
                    "PATHOLOGY": CONDITIONS[c],
                    "EVIDENCES": str(found),
                }
            )
        pd.DataFrame(rows).to_csv(folder / f"release_{split}_patients.csv", index=False)
