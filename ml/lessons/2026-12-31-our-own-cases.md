# Lesson 2: 9 out of 10, and the one it missed is the one we show

Dec 31, 2026 · `python score_cases.py` · trained on 50,000 **real DDXPlus** training patients, tested on **10 patients we wrote
ourselves** (`our_cases.py`). Run and written by Claude for Gor. The 10 cases have had **no medical review**.

## The question

The model gets 99.65% on DDXPlus patients. How does it do on patients written by someone else?

We wrote the cases and saved them in Git before the model ever saw them, and changed nothing after. Gor guessed first: 5 to 7
right, and over 90% sure.

## What happened

| | Our 10 cases |
| --- | --- |
| Right on the first guess | **9 of 10** |
| Right in the top 3 | 10 of 10 |
| How sure it was, on average | 99% |

| Patient | Correct diagnosis | The model's guess | How sure |
| --- | --- | --- | --- |
| **Daniel Ortiz** | **Heart attack (NSTEMI / STEMI)** | **Unstable angina (wrong)** | **over 99%** |
| Helen Marsh | Stable angina | Right | 98% |
| Victor Osei | Unstable angina | Right | over 99% |
| Noah Lindqvist | Pericarditis | Right | 98% |
| Renee Castillo | Pulmonary embolism | Right | 99% |
| Omar Haddad | GERD | Right | over 99% |
| Grace Whitlock | Pneumonia | Right | over 99% |
| Maya Feldman | Asthma attack | Right | over 99% |
| Walter Dunn | COPD flare-up | Right | over 99% |
| Chloe Ramirez | Panic attack | Right | over 99% |

Training on 10,000 or 200,000 patients gave the same 9, and the same miss.

## Why: Daniel and Victor, side by side

Both said it got worse lately (`E_13`) and that it hurts at rest (`E_14`). In the 50,000 training patients, about 70% of people with
unstable angina say yes to each. **Nobody with a heart attack ever does.** So each yes makes unstable angina about 650 times more
likely than a heart attack, and `predict` in `model.py` multiplies the two.

For Victor that is the right answer. For Daniel it isn't, and nothing else he says can outweigh it. The model gave his real diagnosis
about a 1 in a million chance.

His case may also be unfair: a troponin test separates the two, and the model never sees one. We still count it as wrong.

## One new idea: ten patients can't prove much

Flip a coin 10 times and you might get 7 heads. That doesn't make it a 70% coin. Ten tries leave a lot of room for luck.

It's the same here. With 9 of 10 right, the model's true score on patients like these could be anywhere from about 60% to 98%. That
range is called a **confidence interval**. (It isn't the model's own confidence, which is how sure it is about one patient.) More
cases make the range narrower.

## Don't be fooled

- **Our patients were easy.** Nine of them tell a textbook story: clear answers, nothing forgotten, one classic pattern each. So 9 of
  10 says the model handles textbook stories. It doesn't say it handles messy ones.
- **It was just as sure when it was wrong.** A student watching the number would have no warning.
- **Some right answers came with odd reasons.** Grace's tiredness and poor appetite counted *against* pneumonia, because no pneumonia
  patient in the training data says yes to those two questions. Her other answers outweighed it.
- **We matched the answers to the dataset's questions by hand.** Noah's pain spreads to a spot no training patient had, so the model
  treats that answer as unknown.

## For a medical person to check

The full list is in `our_cases_review.md`, patient by patient. The ones that matter most:

1. Daniel and Victor: can they be told apart from heart attack or unstable angina without an ECG and troponin?
2. Do all 10 diagnoses fit the answers best?
3. Omar and Chloe: what would you rule out before settling on reflux or a panic attack?
4. Is it realistic that pneumonia patients are tired and don't eat? The training data says otherwise.

## Check yourself

1. The model got 9 of 10. Why can't we say "it's 90% accurate"?
2. Victor and Daniel gave the same two answers. Why did they help with one and ruin the other?
3. Why did we save the cases in Git before running the model?

## Your turn

Try to fool it. Copy Grace in a new file `fool_it.py`, and make her less textbook: remove the fever, the chills and the colored mucus,
the way an older patient might not mention them. Score her with `score` from `score_cases.py` and print `top3`. Guess first.

It worked if you can name the answer that changed the result most. Don't change `our_cases.py`: a test you keep adjusting stops being
a test.

## Next

Write the next 10 cases messier: patients who forget, say "I don't know", or don't fit the textbook. Our guess: the score drops and the
model stays too sure of itself.

## Answers

1. Ten patients is too few, so luck plays a big part, and ours were mostly textbook stories. The honest version is "9 of our 10 cases".
2. In the training data, unstable angina patients often say both, and no heart attack patient ever does. Victor has unstable angina,
   so they point the right way. Daniel has a heart attack, so they point the wrong way.
3. So nobody could adjust a patient after seeing the score. Otherwise we'd be fitting the test to the model.
