"""How accurate is the Manage-mode engine? (SCRUM-53)

    python evaluate.py --case ../web/src/data-access/cases/real-record/sepsis-case.json
    python evaluate.py --demo <path to mimic-iv-clinical-database-demo-2.2>

--case needs no download. The case patient was left out of the engine's data, so what really happened to her
    is a fair test: follow the treatment she got and compare the engine's vitals with hers, hour by hour.
--demo is the full check. Leave one ICU stay out, predict each of its next hours from the other stays, and
    repeat for every stay.

Both compare with "nothing changes": the next hour looks just like this one. An engine that can't beat that
hasn't learned how patients change.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import pandas as pd

from matching import ACTIONS, VITALS, TrajectoryMatcher, build_transitions


def follow_real_course(case: dict) -> pd.DataFrame:
    """The engine's vitals, the real ones, and "nothing changes", for every hour of the case patient's stay."""
    rows = []
    path = ""
    for now, later in zip(case["real_course"], case["real_course"][1:], strict=False):
        path = f"{path}/{now['action']}" if path else now["action"]
        for v in VITALS:
            rows.append(
                {
                    "hour": later["hour"],
                    "vital": v,
                    "real": later["state"][v],
                    "engine": case["tree"][path]["state"][v],
                    "nothing changes": case["start"][v],
                }
            )
    return pd.DataFrame(rows)


def leave_one_stay_out(transitions: pd.DataFrame, k: int) -> pd.DataFrame:
    """One row per real moment and vital: what happened in the next hour, and three ways to predict it."""
    rows = []
    for stay, moments in transitions.groupby("stay"):
        others = transitions[transitions["stay"] != stay]
        matcher = TrajectoryMatcher(transitions, k=k, exclude_stay=stay)
        average = others.groupby("action")[[f"d_{v}" for v in VITALS]].mean()
        for m in moments.to_dict("records"):
            if m["action"] not in average.index:
                continue
            state = {v: float(m[v]) for v in VITALS}
            predicted, _ = matcher.step(state, m["action"], m["map_change"])
            for v in VITALS:
                rows.append(
                    {
                        "stay": stay,
                        "action": m["action"],
                        "vital": v,
                        "real": state[v] + m[f"d_{v}"],
                        "engine": predicted[v],
                        "average change": state[v] + average.loc[m["action"], f"d_{v}"],
                        "nothing changes": state[v],
                    }
                )
    return pd.DataFrame(rows)


def average_error(results: pd.DataFrame, by: list[str]) -> pd.DataFrame:
    """Average distance from what really happened (MAE), in each vital's own units. Lower is better."""
    ways = [c for c in ("engine", "average change", "nothing changes") if c in results]
    errors = results[by].copy()
    for way in ways:
        errors[way] = (results[way] - results["real"]).abs()
    return errors.groupby(by, sort=False).mean().round(2)


def load_demo(demo: Path) -> tuple[pd.DataFrame, int]:
    """The same moments build_case.py uses."""
    from build_case import K, hourly_actions, hourly_vitals, sepsis_stays

    stays = sepsis_stays(demo)
    hourly = hourly_vitals(demo, stays)
    actions = hourly_actions(demo, stays)
    labeled = hourly.merge(actions[["stay_id", "hour", "action"]], on=["stay_id", "hour"], how="left")
    labeled["action"] = labeled["action"].fillna("none")
    labeled["stay"] = labeled["stay_id"].astype(str)
    return build_transitions(labeled), K


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--case", type=Path)
    parser.add_argument("--demo", type=Path)
    args = parser.parse_args()
    if not (args.case or args.demo):
        parser.error("pass --case, --demo, or both")

    if args.case:
        course = follow_real_course(json.loads(args.case.read_text(encoding="utf-8")))
        print("One patient (the case), her real treatment, hour by hour. Average error:")
        print(average_error(course, ["vital"]).to_string())
        print("\nMAP, hour by hour:")
        print(course[course["vital"] == "map"].drop(columns="vital").to_string(index=False))

    if args.demo:
        transitions, k = load_demo(args.demo)
        results = leave_one_stay_out(transitions, k)
        print(
            f"\nEvery stay left out in turn: {results['stay'].nunique()} stays, {len(results) // len(VITALS)} moments."
        )
        print("Average error one hour ahead:")
        print(average_error(results, ["vital"]).to_string())
        print("\nMAP, by treatment:")
        on_map = results[results["vital"] == "map"]
        print(average_error(on_map, ["action"]).reindex(ACTIONS).to_string())


if __name__ == "__main__":
    main()
