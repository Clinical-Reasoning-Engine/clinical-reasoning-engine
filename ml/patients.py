"""Reads DDXPlus: synthetic patients, each with a diagnosis and a list of findings.

A model needs numbers, so every patient becomes a row of 0s and 1s, one column per finding.
DDXPlus writes a yes/no finding as "E_55" and one with a value as "E_54_@_V_161"
(question E_54, answer V_161). Each of those is a column.
"""

from __future__ import annotations

import ast
import json
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import sparse

VALUE = "_@_"
AGE_EDGES = [0, 15, 30, 45, 60, 75]
# Known from the start, so never something to ask.
ALWAYS_KNOWN = ("AGE", "SEX")


@dataclass
class Patients:
    X: sparse.csr_matrix  # patients x findings, 0 or 1
    y: np.ndarray  # index into conditions
    findings: list[str]
    conditions: list[str]

    @property
    def questions(self) -> list[str]:
        """The question behind each column: E_54_@_V_161 answers question E_54."""
        return [f.split(VALUE)[0] for f in self.findings]


def find_file(folder: Path, name: str) -> Path:
    """DDXPlus comes zipped; unzipping gives a file with or without .csv."""
    for suffix in (".zip", ".csv", ""):
        path = folder / f"{name}{suffix}"
        if path.is_file():
            return path
    raise FileNotFoundError(f"{name} isn't in {folder}. See ml/README.md for the download.")


def age_band(age: int) -> str:
    start = [edge for edge in AGE_EDGES if age >= edge][-1]
    return f"AGE{VALUE}{start}+"


def load(folder: Path, split: str, limit: int | None = None, like: Patients | None = None) -> Patients:
    """Loads one split ("train", "validate" or "test").

    Pass the training patients as `like` for the other two, so the columns mean the same thing.
    A finding that never appeared in training is dropped: the model knows nothing about it.
    """
    evidences = json.loads((folder / "release_evidences.json").read_text(encoding="utf-8"))
    rows = pd.read_csv(find_file(folder, f"release_{split}_patients"), nrows=limit)

    def findings_of(row) -> list[str]:
        found = [age_band(int(row.AGE)), f"SEX{VALUE}{row.SEX}"]
        for item in ast.literal_eval(row.EVIDENCES):
            question, _, value = item.partition(VALUE)
            # The default value means "doesn't apply", the same as not having the finding.
            if value and value == str(evidences.get(question, {}).get("default_value")):
                continue
            found.append(item)
        return found

    per_patient = [findings_of(row) for row in rows.itertuples()]
    findings = like.findings if like else sorted({f for fs in per_patient for f in fs})
    conditions = like.conditions if like else sorted(rows.PATHOLOGY.unique())
    column = {f: i for i, f in enumerate(findings)}

    row_index, col_index = [], []
    for i, fs in enumerate(per_patient):
        cols = {column[f] for f in fs if f in column}
        row_index += [i] * len(cols)
        col_index += cols
    X = sparse.csr_matrix(
        (np.ones(len(col_index), dtype=np.float32), (row_index, col_index)), shape=(len(rows), len(findings))
    )
    y = np.array([conditions.index(c) for c in rows.PATHOLOGY])
    return Patients(X, y, findings, conditions)


def question_texts(folder: Path) -> dict[str, str]:
    evidences = json.loads((folder / "release_evidences.json").read_text(encoding="utf-8"))
    return {name: e["question_en"] for name, e in evidences.items()}
