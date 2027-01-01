"""Tests for messy answers, calibration and troponin, on made-up patients."""

import re
import sys
from pathlib import Path

import numpy as np
import pytest

ML = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ML))

import labs  # noqa: E402
import made_up  # noqa: E402
from calibrate import calibrate, confidence_gap  # noqa: E402
from messy import FORGETS, UNSURE, make_messy  # noqa: E402
from messy_cases import MESSY_CASES  # noqa: E402
from messy_cases import REVIEW_PAGE as MESSY_PAGE  # noqa: E402
from model import DiagnosisModel  # noqa: E402
from our_cases import CASES, review_page  # noqa: E402
from patients import load  # noqa: E402


@pytest.fixture(scope="module")
def train(tmp_path_factory):
    folder = tmp_path_factory.mktemp("ddxplus")
    made_up.write(folder)
    return load(folder, "train")


@pytest.fixture(scope="module")
def model(train):
    return DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)


def test_messy_cases_are_complete():
    assert len({c.name for c in [*CASES, *MESSY_CASES]}) == 20
    assert all(c.check for c in MESSY_CASES)
    page = review_page(MESSY_CASES, "Our 10 messier test cases", "messy_cases.py")
    assert MESSY_PAGE.read_text(encoding="utf-8") == page, "run `python messy_cases.py`"


def test_training_never_uses_our_cases():
    for name in ("train.py", "model.py", "patients.py", "messy.py", "calibrate.py"):
        assert not re.search("our_cases|messy_cases|score_cases", (ML / name).read_text(encoding="utf-8"))


def test_messy_answers(train):
    messy, known = make_messy(train, seed=0)
    always = np.isin(train.questions, ["AGE", "SEX"])
    assert known[:, always].all()
    assert (messy.X[:, always] != train.X[:, always]).nnz == 0
    assert known[:, ~always].mean() == pytest.approx(1 - UNSURE, abs=0.01)
    before, after = train.X.toarray() > 0, messy.X.toarray() > 0
    assert not after[~known].any()
    lost = before & ~after & known
    assert lost.sum() / (before & known)[:, ~always].sum() == pytest.approx(FORGETS, abs=0.02)


def test_one_row_of_known_is_the_same_as_one_per_patient(train, model):
    known = model.known({"E_1", "E_2"})
    everyone = np.tile(known, (len(train.y), 1))
    assert model.predict(train.X, known) == pytest.approx(model.predict(train.X, everyone))


def test_an_unknown_answer_is_not_counted_as_a_no():
    """Of 4 patients, 2 said yes, 1 said no and 1 didn't know: 2 of 3, not 2 of 4."""
    from scipy import sparse

    X = sparse.csr_matrix(np.array([[1], [1], [0], [0]], dtype=float))
    known = np.array([[True], [True], [True], [False]])
    m = DiagnosisModel.fit(X, np.zeros(4, dtype=int), 1, ["E_1"], known)
    assert np.exp(m.log_yes[0, 0]) == pytest.approx((2 + 1) / (3 + 2))


def test_calibration_changes_how_sure_but_not_the_guess(train, model):
    messy, known = make_messy(train, seed=0, amount=2)
    better = calibrate(model, messy.X, messy.y, known)
    a, b = model.predict(messy.X, known), better.predict(messy.X, known)
    assert (a.argmax(axis=1) == b.argmax(axis=1)).all()
    assert confidence_gap(b, messy.y) <= confidence_gap(a, messy.y) + 0.01


def test_troponin_is_bayes_by_hand():
    conditions = [labs.HEART_ATTACK, "Unstable angina"]
    after = labs.update(np.array([0.5, 0.5]), ("repeat", True), conditions)
    assert after[0] == pytest.approx(0.993 / (0.993 + 0.083))
    assert labs.chance_of(("first", False), conditions) == pytest.approx([0.105, 0.4])


def test_every_troponin_result_belongs_to_a_case():
    assert set(labs.TROPONIN) <= {c.name for c in [*CASES, *MESSY_CASES]}
