# Lesson 1: 99.65% right, and still wrong about Daniel

Dec 31, 2026 · `python train.py` and `python daniel.py` · **real DDXPlus dataset**, 50,000 training patients, scored on 50,000
validation patients the model hadn't seen. Run and written by Claude for Gor.

## The question

Can counting alone (naive Bayes) recognize 49 conditions from a patient's answers? And do its suggested questions help?

## What happened

Every answer known:

| | Right on the first guess | Right in the top 3 |
| --- | --- | --- |
| Always guess the most common condition | 6.5% | 17.9% |
| Logistic regression | 99.59% | 100.0% |
| **Our naive Bayes** | **99.65%** | **99.99%** |

Only some questions asked, over 1,000 played interviews:

| Questions asked | Random questions | The model's best question |
| --- | --- | --- |
| 3 | 14% | 55% |
| 5 | 18% | 81% |
| 10 | 31% | 97% |
| 20 | 48% | 99% |

Then we gave it Daniel Ortiz's answers. His case is an **NSTEMI**, a kind of heart attack. The model ended up **over 99% sure of
unstable angina**, with heart attack under 1%.

## Why it scores so high

The patients were made by a program that follows rules, and the rules leave clear fingerprints. Most findings show up in about 70%
of the patients with a condition and in none of the others. Take "pain spreads to the left upper arm":

- in 74% of heart attack patients
- in none of the pericarditis patients in our training data

One yes nearly rules pericarditis out. Real patients aren't that tidy. The model learned the program's rules, and learned them well.

## Why it got Daniel wrong

Follow `walk_through` in `daniel.py`. After "sweating, nausea, short of breath" the model gives heart attack 6%. Then he says it got
worse over two weeks, and that it hurts even at rest:

| Finding | Unstable angina | Heart attack |
| --- | --- | --- |
| Worse over the last 2 weeks (`E_13`) | 71% | never seen |
| Chest pain at rest (`E_14`) | 67% | never seen |

In this data, no heart attack patient ever had either one, so two yeses wipe the heart attack out.

It's also missing the clue that matters. In our case file, a rising troponin is what separates an NSTEMI from unstable angina, and
DDXPlus has no lab results. **No amount of training can fix a clue that isn't in the data.**

## One new idea: confident isn't the same as correct

A weather app that says "100% chance of sun" and a friend who shrugs "probably sun" can both be wrong. The app just sounds surer.

Naive Bayes treats every finding as separate evidence, so it multiplies its certainty each time. On test patients that works, because
they follow the same rules as the training patients. Daniel doesn't: we wrote him. Ask a model about someone unlike its training data
and it can be wrong without any sign of doubt.

## Don't be fooled

- **The dataset has strange facts.** Two thirds of its heart attack patients have HIV (`E_2`), and no unstable angina patient does.
  The model uses that as evidence. We would never teach it to a student.
- **"The model's best question" assumes perfect answers.** Real patients forget and misunderstand.
- **We matched Daniel's answers to the dataset's questions by hand.** Nobody medical has checked the matches.
- **It can't suggest aortic dissection**, which isn't in the dataset.
- Out of 1,000 interviews, a difference of 2 or 3 points can be luck.

So this model shouldn't judge a student's diagnosis. What looks promising is the question-asking: 81% against 18% after five questions.

## Check yourself

1. Why do we compare with "always guess the most common"?
2. The model was over 99% sure and wrong. What does that tell you about its 99.65%?
3. Would 20 times more training patients fix Daniel's diagnosis?

## Your turn

Find out how little data the model needs. In a new file `learning_curve.py`, load the training and validation patients once. Then train
`DiagnosisModel.fit` on the first 100, 300, 1,000 and 5,000 training patients (`train.X[:n]`, `train.y[:n]`) and print `top(..., 1)` from
`train.py` for each. Guess the four numbers first.

It worked if the score rises every time and ends close to 99%.

## Next

Hide some of each patient's answers on purpose, the way a real patient forgets things, and see whether the best questions change. Our
guess: the scores drop a little, and the model falls back on questions with several clues behind them.

## Answers

1. It's the score you get for learning nothing. Here it's 6.5%, so 99.65% means the model learned a lot. If 95% of patients had the
   same condition, 95% would mean nothing.
2. That it holds for patients made by the same rules. It says little about patients who aren't.
3. No. The missing clue, troponin, isn't in the data, and the pattern that misled the model would still be there.
