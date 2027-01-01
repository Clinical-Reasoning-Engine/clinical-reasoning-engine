# engine/

Python trajectory-matching engine (owner: Arad).

## What it does (sepsis POC)

1. `build_case.py` reads the open-access MIMIC-IV demo, finds the 23 ICU stays with sepsis
   as a top-3 diagnosis, and builds an hourly table per stay: five vitals (smoothed with a
   3-hour rolling median) and what the care team did that hour (`none`, `fluids` = an IV fluid
   bolus, `pressor` = a vasopressor running).
2. `matching.py` turns that into "moments" (this hour → next hour). For a simulated patient in
   state S who gets action A, it finds the k = 8 real moments with action A whose state is
   closest to S (standardized vitals plus last hour's MAP change) and averages their next-hour change.
3. The script picks one textbook septic stay as the case patient (fever, HR > 100, RR > 20,
   MAP < 65), leaves it out of the matching pool, precomputes every action path for 6 hours
   (1,093 states), and writes `web/src/data-access/cases/real-record/sepsis-case.json` for the web app.

The web app never runs Python: it looks up the precomputed state for the student's path.

## Known limits

- 23 stays is small, and only 35 matched moments are fluid boluses, so predictions are coarse.
- This is observational data: sicker patients get more treatment, so matching can make treatment
  look less helpful than it is (confounding by indication). The MAP-trend feature reduces this
  but does not remove it. Full MIMIC-IV and more severity features (lactate, prior pressor dose)
  are the next step.

## How accurate is it? (SCRUM-53)

`evaluate.py` compares the engine with "nothing changes", a guess that every vital stays where it is. If the engine can't
beat that, it hasn't learned how patients change.

**One patient so far, the case patient.** She was left out of the engine's data, so this is a fair test. We followed the treatment
she really got for 6 hours and compared. Average error, lower is better:

| Vital | Engine | Nothing changes | Better |
| --- | --- | --- | --- |
| Heart rate (bpm) | 6.42 | 8.83 | engine |
| **Blood pressure, MAP (mmHg)** | **3.10** | **1.67** | **nothing changes** |
| Breathing rate (per min) | 1.37 | 1.17 | nothing changes |
| Oxygen, SpO2 (%) | 1.35 | 2.00 | engine |
| Temperature (°F) | 1.48 | 1.73 | engine |

- **MAP is the number the demo is about, and the engine loses on it.** Hers stayed at 59 to 60. The engine had it between 55.6 and
  57.4, too low in all 6 hours.
- Her treatment included two fluid boluses. That fits the known limit above: sicker patients get more fluids, so the engine learned
  that fluids go with low pressure.
- **One patient can't settle it.** The full check leaves out each of the 23 stays in turn. The code is ready and tested on made-up
  stays, but hasn't run on the real data yet. It needs the demo download: `python evaluate.py --demo <path>`.
- Vitals are smoothed over 3 hours, which includes the hour after. That makes the next hour easier to guess for both methods.

## Run

```bash
pip install -r requirements.txt ruff pytest
ruff check . && pytest
python build_case.py <path to mimic-iv-clinical-database-demo-2.2> ../web/src/data-access/cases/real-record/sepsis-case.json
python evaluate.py --case ../web/src/data-access/cases/real-record/sepsis-case.json   # no download needed
python evaluate.py --demo <path to mimic-iv-clinical-database-demo-2.2>
```

**Never commit credentialed MIMIC data or anything derived from it.** Only the open-access
demo may be used (see `web/src/data-access/cases/real-record/README.md`).
