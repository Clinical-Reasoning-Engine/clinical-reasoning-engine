"""Troponin: a clue DDXPlus doesn't have. The numbers come from published studies, not from training.

NOT MEDICALLY REVIEWED. Found and matched to DDXPlus conditions by Claude. For learning only.

Two different results, because they mean different things:
- FIRST: is the first blood test above the normal limit (the 99th percentile)?
- REPEAT: was it tested again, and did it rise enough to point to a heart attack?
"""

from __future__ import annotations

import numpy as np

HEART_ATTACK = "Possible NSTEMI / STEMI"

# How often the first test is raised, per condition.
FIRST = {
    # 89.5% of heart attacks; 77.1% of the others were normal. https://pubmed.ncbi.nlm.nih.gov/25646632/
    HEART_ATTACK: 0.895,
    # 60% in a registry (highest value, not always the first), so a raised result can't rule it out. https://www.acc.org/latest-in-cardiology/articles/
    # 2018/04/06/09/23/does-ua-still-exist-in-the-era-of-high-sensitivity-cardiac-troponin-assays
    "Unstable angina": 0.60,
    # Older test, patients with normal blood pressure. https://www.aafp.org/afp/2010/0101/p68a.html
    "Pulmonary embolism": 0.276,
    # Older test. https://pubmed.ncbi.nlm.nih.gov/14680742
    "Pericarditis": 0.322,
    # Nearly all, partly because a raised troponin is used to diagnose it, so 99% is our rounding.
    # https://doi.org/10.1161/CIRCULATIONAHA.118.035319
    "Myocarditis": 0.99,
    # Acute heart failure. https://doi.org/10.1093/eurjhf/hfs110
    "Acute pulmonary edema": 0.50,
    # Hospital patients. https://www.chg.ox.ac.uk/publications/1563200
    "Acute COPD exacerbation / infection": 0.445,
    # Hospital patients a doctor chose to test. https://www.nature.com/articles/s41598-020-78287-1
    "Pneumonia": 0.391,
}
FIRST_OTHERS = 0.229  # people tested for a heart attack who didn't have one (100% - 77.1%, first source above)

# Testing again after an hour: 99.3% and 91.7%. https://pmc.ncbi.nlm.nih.gov/articles/PMC9168511
# Two shortcuts of ours. 99.3% counts heart attacks that weren't ruled out, which is a bit more than those that clearly
# rose. And the 8.3% is for everyone without a heart attack together, because we found no number per condition.
REPEAT = {HEART_ATTACK: 0.993}
REPEAT_OTHERS = 1 - 0.917

# What each patient's test showed. Decided before any model saw the new cases. Patients not listed weren't tested.
# Daniel's is from his case file in the app: 210, then 860 ng/L.
TROPONIN: dict[str, tuple[str, bool]] = {
    "Daniel Ortiz": ("repeat", True),
    "Helen Marsh": ("first", False),
    "Victor Osei": ("repeat", False),
    "Noah Lindqvist": ("first", False),
    "Renee Castillo": ("first", False),
    "Omar Haddad": ("first", False),
    "Walter Dunn": ("first", True),  # a trap: raised, and not a heart attack
    "Ruth Abernathy": ("repeat", True),
    "Jamal Whitaker": ("first", True),  # a trap: raised, and not a heart attack
    "Gloria Bennett": ("repeat", False),
    "Stanley Kowal": ("first", False),
    "Leo Tanaka": ("first", False),
    "Frank Delgado": ("repeat", False),
}


def chance_of(result: tuple[str, bool], conditions: list[str]) -> np.ndarray:
    """How likely this test result is under each condition."""
    test, positive = result
    table, others = (FIRST, FIRST_OTHERS) if test == "first" else (REPEAT, REPEAT_OTHERS)
    raised = np.array([table.get(c, others) for c in conditions])
    return raised if positive else 1 - raised


def update(chances: np.ndarray, result: tuple[str, bool], conditions: list[str]) -> np.ndarray:
    """Bayes' rule: multiply what we believed by how well the result fits, then make it add up to 1 again."""
    new = chances * chance_of(result, conditions)
    return new / new.sum()
