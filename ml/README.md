# ml/: a diagnosis model, and a way to learn how it works

Trains a model that looks at a patient's findings and gives a chance for each condition. It also works halfway through a
history, and says which question would clear up the most doubt.

**Nothing here is in the app.** The rules still set every score. Whether the app uses a model is a team decision
(SCRUM-51, SCRUM-52).

## Learn with Claude

In Claude Code, in this repo, type `/train-model`. It asks you to predict the result first, trains, explains what happened
with the real numbers, quizzes you, and leaves a small exercise. Each run adds a lesson to `lessons/`.

## Set up (once)

1. Python 3.12 or newer, then `pip install -r ml/requirements.txt`.
2. Download the English DDXPlus dataset (free, no account) from
   <https://figshare.com/articles/dataset/DDXPlus_Dataset_English_/22687585>: press **Download all**.
3. Unzip that one file into `ml/data/`. Leave the `release_..._patients.zip` files inside it zipped. Git ignores `ml/data/`.

No download yet? `--made-up` uses invented patients.

## Run

```bash
cd ml
python train.py --made-up          # try it now
python train.py                    # the real dataset, 50,000 training patients
python train.py --patients 200000  # more patients: slower, maybe better
python train.py --final            # the test set. Once, at the very end.
python daniel.py                   # what the model thinks of Daniel Ortiz after each answer
python score_cases.py              # our own 10 test cases: how many it gets right, and how sure it was
python improve.py                  # messy training, calibration and troponin, tested on all 20 of our cases
python question_check.py           # are the model's questions any good on our cases?
```

The report is printed and saved in `ml/out/report.json`.

| File | What it does |
| --- | --- |
| `patients.py` | reads DDXPlus and turns each patient into a row of 0s and 1s |
| `model.py` | naive Bayes by hand: training, predicting, and picking the best next question |
| `train.py` | trains, compares with baselines, plays interviews, writes the report |
| `daniel.py` | walks the model through Daniel Ortiz's answers, one question at a time |
| `our_cases.py` | 10 patients we wrote, **only for testing, never for training**. Not medically reviewed |
| `our_cases_review.md` | the same patients as a page for a medical reviewer |
| `score_cases.py` | scores the model on our cases |
| `messy_cases.py`, `messy_cases_review.md` | 10 harder patients, with the same rules: **never for training**, not medically reviewed |
| `messy.py` | makes training patients forget, make mistakes, and say "I don't know" |
| `calibrate.py` | makes the model as sure as it deserves to be |
| `labs.py` | troponin, with numbers from published studies. Not medically reviewed |
| `improve.py` | compares all of these, one change at a time |
| `question_check.py` | checks the model's questions on our 20 cases |
| `made_up.py` | invented patients for tests and practice |

## What it can't tell you

- **The patients are synthetic.** They come from a rule-based system, so a high score means the model learned those rules. It
  doesn't show that it works on real people.
- **Aortic dissection and costochondritis aren't in the dataset.** The model can't suggest them, and dissection is a
  can't-miss diagnosis for chest pain. NSTEMI and STEMI are one class.
- **Some of its "facts" are wrong.** In this data, two thirds of heart attack patients have HIV. See
  `lessons/2026-12-31-first-real-run.md`.
- **It breaks on patients who don't fit the textbook.** 9 of our 10 tidy cases right, 3 of our 10 messy ones. See lessons 2 to 5.
- **Its questions aren't better than a normal interview order** on our 20 patients, and some of its reasons look wrong. See lesson 6.
- **The dataset has no exam, lab or ECG findings**, only symptoms and history. `labs.py` adds troponin for our own cases only.
- For learning and research only. Never for real patients.

## Credit

DDXPlus: Fansi Tchango et al., *DDXPlus: A New Dataset For Automatic Medical Diagnosis*, NeurIPS 2022,
<https://arxiv.org/abs/2205.09148>. Released under CC BY. Say so wherever we show results from it.
