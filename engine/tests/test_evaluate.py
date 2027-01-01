"""Tests for evaluate.py using small made-up stays (no MIMIC data)."""

import sys
from pathlib import Path

import pandas as pd
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from evaluate import average_error, follow_real_course, leave_one_stay_out  # noqa: E402
from matching import VITALS, build_transitions  # noqa: E402


def stays(steps: dict[str, tuple[str, float]]) -> pd.DataFrame:
    """Each stay gets one treatment, and MAP moves by the same amount every hour."""
    rows = [
        {
            "stay": s,
            "hour": h,
            "action": a,
            "hr": 100.0,
            "map": 60.0 + step * h,
            "rr": 20.0,
            "spo2": 95.0,
            "temp_f": 99.0,
        }
        for s, (a, step) in steps.items()
        for h in range(5)
    ]
    return build_transitions(pd.DataFrame(rows))


def test_beats_nothing_changes_when_patients_do_change():
    results = leave_one_stay_out(stays({"A": ("pressor", 3.0), "B": ("pressor", 3.0)}), k=2)
    error = average_error(results, ["vital"])
    assert error.loc["map", "engine"] == 0
    assert error.loc["map", "nothing changes"] == 3


def test_a_stay_never_predicts_itself():
    """B is the only one that falls. Predicted from A alone, it must come out as rising."""
    results = leave_one_stay_out(stays({"A": ("none", 2.0), "B": ("none", -2.0)}), k=2)
    b = results[(results["stay"] == "B") & (results["vital"] == "map")]
    assert (b["engine"] > b["nothing changes"]).all()


def test_follows_the_treatment_she_really_got():
    start = dict.fromkeys(VITALS, 50.0)
    after = {**start, "map": 55.0}
    case = {
        "start": start,
        "tree": {"": {"state": start}, "fluids": {"state": after}, "none": {"state": start}},
        "real_course": [
            {"hour": 0, "state": start, "action": "fluids"},
            {"hour": 1, "state": {**start, "map": 56.0}, "action": "none"},
        ],
    }
    error = average_error(follow_real_course(case), ["vital"])
    assert error.loc["map", "engine"] == pytest.approx(1)
    assert error.loc["map", "nothing changes"] == pytest.approx(6)
