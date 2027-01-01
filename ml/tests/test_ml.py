"""Tests on made-up patients, so CI needs no dataset."""

import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import made_up  # noqa: E402
from daniel import ANSWERS  # noqa: E402
from model import DiagnosisModel  # noqa: E402
from patients import age_band, load  # noqa: E402
from train import run  # noqa: E402


@pytest.fixture(scope="module")
def folder(tmp_path_factory):
    path = tmp_path_factory.mktemp("ddxplus")
    made_up.write(path)
    return path


@pytest.fixture(scope="module")
def train(folder):
    return load(folder, "train")


@pytest.fixture(scope="module")
def model(train):
    return DiagnosisModel.fit(train.X, train.y, len(train.conditions), train.questions)


def test_reads_patients(train):
    assert train.conditions == made_up.CONDITIONS
    assert set(np.unique(train.X.data)) == {1.0}
    # The default value means "doesn't apply", so it isn't a finding.
    assert "E_V_@_V_0" not in train.findings
    assert "E_V_@_V_1" in train.findings
    # Every patient has one age band and one sex.
    known = np.isin(train.questions, ["AGE", "SEX"])
    assert (np.asarray(train.X[:, known].sum(axis=1)) == 2).all()


@pytest.mark.parametrize("age, band", [(0, "AGE_@_0+"), (14, "AGE_@_0+"), (15, "AGE_@_15+"), (99, "AGE_@_75+")])
def test_age_bands(age, band):
    assert age_band(age) == band


def test_other_splits_use_the_training_columns(folder, train):
    validate = load(folder, "validate", like=train)
    assert validate.findings == train.findings
    assert validate.X.shape[1] == train.X.shape[1]


def test_missing_file_says_where_to_get_it(tmp_path):
    (tmp_path / "release_evidences.json").write_text("{}")
    with pytest.raises(FileNotFoundError, match="README"):
        load(tmp_path, "train")


def test_matches_bayes_by_hand():
    """Two conditions, one finding. 3 of 4 A patients have it, 1 of 4 B patients do."""
    from scipy import sparse

    X = sparse.csr_matrix(np.array([[1], [1], [1], [0], [1], [0], [0], [0]], dtype=float))
    y = np.array([0, 0, 0, 0, 1, 1, 1, 1])
    m = DiagnosisModel.fit(X, y, 2, ["E_1"])
    # With the extra patients: 4/6 for A and 2/6 for B, and both equally common, so 4/6 after a yes.
    assert m.predict(sparse.csr_matrix([[1.0]]))[0] == pytest.approx([4 / 6, 2 / 6])
    assert m.predict(sparse.csr_matrix([[0.0]]))[0] == pytest.approx([2 / 6, 4 / 6])
    # Not asked: back to how common they are, whatever the patient would have said.
    assert m.predict(sparse.csr_matrix([[1.0]]), m.known(set()))[0] == pytest.approx([0.5, 0.5])


def test_best_questions(model):
    start = np.exp(model.log_prior)
    best = model.best_questions(start, set(), top=12)
    names = [q for q, _ in best]
    gains = [g for _, g in best]
    assert gains == sorted(gains, reverse=True)
    assert min(gains) >= -1e-9  # on average, an answer never adds doubt
    # E_0 is just as common in every condition, so it is never worth asking early.
    assert names.index("E_0") > 5 if "E_0" in names else True
    assert names[0] not in [q for q, _ in model.best_questions(start, {names[0]})]


def test_learns_something(folder):
    report = run(folder, patients=5000, interviews=150)
    scores = report["every_answer_known"]
    assert report["scored_on"] == "validate"
    assert scores["our naive Bayes"]["top1"] > scores["always guess the most common"]["top1"] + 0.2
    some = report["only_some_questions_asked"]
    assert some["the model's best question"][3] > some["random questions"][3]


def test_daniels_answers_are_well_formed():
    """A finding must belong to the question it answers, and no question is answered twice."""
    answers = [pair for _, learned in ANSWERS for pair in learned.items()]
    assert len({question for question, _ in answers}) == len(answers)
    for question, found in answers:
        assert all(f.split("_@_")[0] == question for f in found)


def test_final_uses_the_test_set(folder):
    assert run(folder, patients=500, interviews=5, final=True)["scored_on"] == "test"
