# Lesson 4: training on messy answers made it less sure, not more right

Dec 31, 2026 · `python improve.py`, steps 2 and 3 · 50,000 **real DDXPlus** training patients with answers we messed up on purpose
(`messy.py`). Run and written by Claude for Gor.

## The question

If the model learns from patients who forget and make mistakes, does it get our messy patients right? And can we make it less
overconfident?

We changed the training answers at random: 10% of yeses became a no (forgot), 2% of noes became a yes (mistaken), and 15% of questions
became "I don't know". **Those rates are our guesses.** We picked them before seeing any result. Then we calibrated the model
(`calibrate.py`).

## What happened

| | Lesson 1 model | + messy training | + calibrated |
| --- | --- | --- | --- |
| Dataset patients, tidy | 99.7% | 99.6% | 99.6% |
| Dataset patients, messy | 98.2% | 98.7% | 98.7% |
| Dataset patients, twice as messy | **83.0%** | **95.6%** | 95.6% |
| Our tidy 10 | 9 | 9 | 9 |
| Our messy 10 | 3 | **3** | 3 |
| How sure it was on our messy 10 | 78% | 68% | 65% |

On messy **dataset** patients it helped a lot. On **our** messy patients it got the same three right. It was less sure of itself,
which is better, but not more correct. With three other random seeds, or 200,000 training patients, it got 3 or 4.

## Why

Look at `fit` in `model.py`. Before, no collapsed-lung patient had sharp pain, so one "sharp" nearly ruled it out. With 2% mistakes
mixed in, a few do. One odd answer now hurts less.

But messing up answers at random doesn't teach the model anything new about medicine. It still hasn't learned that a collapsed lung
can hurt sharply, only that patients sometimes say odd things. Leo has several odd answers, so he's still wrong.

## One new idea: calibration

A weather app is **calibrated** if it rains on 9 of the 10 days it says "90% chance of rain". Being right and being calibrated are
different skills.

Our method is **temperature scaling**: divide the model's scores by one number. Above 1, every guess gets less sure, and the order
stays the same, so it can never turn a wrong guess into a right one. The best number was 1.15, learned on dataset patients the model
hadn't trained on.

It barely mattered, because messy training had already fixed most of the overconfidence. And it was learned from dataset patients, so
it can't know how wrong the model is about patients like ours.

## Don't be fooled

- **"95.6% on messy patients" is still the parking lot.** We messed them up with the same kind of mistakes we trained on.
- **Daniel is still wrong, and still over 99% sure.**
- **It now guesses odd things when unsure.** Dolores is 64, and it says bronchiolitis, which only appears in children in our training
  data. Only 14 of the 50,000 patients have it, and with so few, the model can't tell "rare" from "never".

## Check yourself

1. Messy training raised one score from 83.0% to 95.6% and left another at 3 of 10. Why the difference?
2. Can calibration fix a wrong diagnosis?
3. Why did we learn the temperature from dataset patients and not from our 20 cases?

## Your turn

In `messy.py`, set `MISTAKEN` to 0 and run `python improve.py`. Guess first: what happens to the lesson 1 model on "twice as messy"
patients, which was 83.0%? Then put it back to 0.02.

It worked if you can say which hurts that model more: forgetting a yes, or a mistaken yes.

## Next

Fix the rare conditions, so a 64-year-old can't get a baby's diagnosis. Pick the fix using dataset patients, and only then look at
our cases.

## Answers

1. The first was messed up the same way as the training patients. Ours have real differences, like a collapsed lung with sharp pain.
2. No. It changes how sure the model is, never the order of its guesses.
3. Tuning on our cases would turn the test into training. And 20 patients are too few to learn from.
