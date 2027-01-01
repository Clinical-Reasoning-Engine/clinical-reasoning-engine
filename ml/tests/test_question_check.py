"""Tests for the question check, on made-up patients, so CI needs no dataset."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import made_up  # noqa: E402
from model import DiagnosisModel  # noqa: E402
from our_cases import Case, no, yes  # noqa: E402
from patients import load  # noqa: E402
from question_check import Interview  # noqa: E402


@pytest.fixture(scope="module")
def interview(tmp_path_factory):
    folder = tmp_path_factory.mktemp("ddxplus")
    made_up.write(folder)
    train = load(folder, "train")
    model = DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)
    # E_1 and E_2 are typical of condition A, and E_3 of condition B.
    answers = [("?", "!", yes("E_1", "E_3") | no("E_2", "E_4", "E_999"))]
    return Interview(model, Case("Test", 40, "F", "Condition A", "", answers), train.findings, train.conditions)


def test_the_model_only_asks_what_the_patient_can_answer(interview):
    interview.questions = ["E_1", "E_2", "E_3", "E_4"]
    assert sorted(interview.model_order()) == ["E_1", "E_2", "E_3", "E_4"]


def test_direction(interview):
    moved = dict(interview.direction())
    assert moved["E_1"] > 1  # a typical finding of A points toward A
    assert moved["E_2"] < 1  # not having one points away
    assert moved["E_3"] < 1  # so does a finding typical of B
