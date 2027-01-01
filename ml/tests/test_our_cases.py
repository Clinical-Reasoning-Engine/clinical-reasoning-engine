"""Tests for our own cases, on made-up patients, so CI needs no dataset."""

import re
import sys
from pathlib import Path

import pytest

ML = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ML))

import made_up  # noqa: E402
from model import DiagnosisModel  # noqa: E402
from our_cases import CASES, REVIEW_PAGE, Case, no, review_page, yes  # noqa: E402
from patients import load  # noqa: E402
from score_cases import score, to_row  # noqa: E402


def test_cases_are_complete():
    assert len({c.name for c in CASES}) == len(CASES) == 10
    for c in CASES:
        assert c.check, f"{c.name} has nothing for a medical person to check"
        asked = [q for _, _, findings in c.answers for q in findings]
        assert len(asked) == len(set(asked)), f"{c.name} answers the same question twice"
        for question, found in c.known.items():
            assert all(f == question or f.startswith(f"{question}_@_V_") for f in found)


def test_review_page_is_up_to_date():
    assert REVIEW_PAGE.read_text(encoding="utf-8") == review_page(), "run `python our_cases.py`"


def test_training_never_uses_our_cases():
    for name in ("train.py", "model.py", "patients.py"):
        assert not re.search("our_cases|score_cases", (ML / name).read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def train(tmp_path_factory):
    folder = tmp_path_factory.mktemp("ddxplus")
    made_up.write(folder)
    return load(folder, "train")


def test_scores_a_case(train):
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)
    answers = [("?", "!", yes("E_1", "E_2") | no("E_3", "E_4"))]  # E_1 and E_2 are typical of condition A
    right = Case("Right", 40, "F", "Condition A", "", answers)
    wrong = Case("Wrong", 40, "F", "Condition B", "", answers)
    report = score(model, [right, wrong], train.findings, train.conditions)
    assert (report["cases"], report["right"]) == (2, 1)
    assert [r["guess"] for r in report["results"]] == ["Condition A", "Condition A"]


def test_reports_findings_the_model_never_saw(train):
    case = Case("New", 40, "F", "Condition A", "", [("?", "!", yes("E_999"))])
    assert to_row(case, train.findings)[1] == ["E_999"]


def test_an_answer_the_model_never_saw_is_unknown_not_no(train):
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)
    unseen = Case("Unseen", 40, "F", "Condition A", "", [("?", "!", {"E_V": ["E_V_@_V_99"]})])
    not_asked = Case("Not asked", 40, "F", "Condition A", "", [])
    a, b = score(model, [unseen, not_asked], train.findings, train.conditions)["results"]
    assert a["top3"] == b["top3"]
