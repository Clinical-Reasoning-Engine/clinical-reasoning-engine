# Lesson 6: are its questions any good on our own patients?

Dec 31, 2026 · `python question_check.py` · the lesson 1 model, trained on 50,000 **real DDXPlus** training patients, checked on **our 20
patients** (not medically reviewed). Run and written by Claude for Gor.

## The question

In lesson 1, the model's questions reached 81% after five, against 18% for random ones. After lessons 3 to 5 we thought: fine, don't
let it judge, but let it suggest questions. Does that hold up on our own patients? We decided on two checks before running it.

## What happened

**Check 1, order.** Each patient only answers the questions in their case. How many of the 20 have the right diagnosis first?

| Questions asked | Random order | The model's order | The order we wrote |
| --- | --- | --- | --- |
| 3 | 5.4 | 5 | **9** |
| 5 | 7.1 | 11 | 10 |
| 8 | 9.1 | 11 | 11 |

It beats random after five questions, but not after three. It isn't better than simply asking in the order we wrote, which starts with
"what brings you in?" and then follows up.

**Check 2, direction.** Ask one question alone. Does the answer move the model toward the right diagnosis?

| | Toward | Away |
| --- | --- | --- |
| Tidy 10 | 143 (76%) | 46 |
| Messy 10 | 74 (63%) | 44 |

Away isn't always wrong: "no fever" really is a clue against pneumonia. But some of these look wrong to us:

| Patient | They said | The model's view | In the training data |
| --- | --- | --- | --- |
| Daniel, heart attack | It hurts at rest | 25 times less likely | 0 of 970 heart attack patients |
| Maya, asthma | It's worse at night | 30 times less likely | 0 of 1,056 asthma patients |
| Renee, lung clot | It doesn't spread | almost rules it out | 0 of 1,289 lung clot patients say this |

## Why the 81% didn't carry over

Same reason as lesson 3: the 81% was measured on dataset patients. Choosing a good question uses the same counts as the diagnosis
(`best_questions` in `model.py` reads the same table as `predict`). If the table has never seen asthma at night, both go wrong.

So our advice after lesson 5 was too hopeful, and this changes it.

## One new idea: always ask "compared to what?"

"Our model's questions get 11 of 20" sounds good alone. Next to random (7) it sounds fair. Next to just asking in a normal order (10), it
sounds like nothing special. That comparison is a **baseline**, and picking an honest one matters as much as the model. Random was too
easy to beat.

## What this means for the app

- **Don't let this model explain questions to students.** It would teach that asthma isn't worse at night.
- **The feedback screen (SCRUM-63) doesn't need it.** Our case files already have a written reason (`why`) for every key question. Those
  need a medical check, and nothing else.

## Don't be fooled

- **20 patients is few.** A difference of 1 or 2 can be luck. So "not shown to be better" is fair, and "worse" isn't.
- **The same author wrote the cases and their order.** A real student's order might do worse.
- **Our matching isn't perfect.** We matched Daniel's jaw pain to "under the jaw" and Victor's to "jaw". No unstable angina patient in
  the training data has pain in the "jaw", so Victor's answer counts heavily against him. We left it, because the cases are locked.

## For a medical person to check

Are pain at rest (heart attack), worse at night (asthma) and pain that doesn't spread (lung clot) really as common as we think?

## Check yourself

1. Why did 81% drop to "about as good as a normal order"?
2. The model gets 11 of 20. What else do you need to know before you call that good?
3. The model says "worse at night" points away from asthma. Where did it learn that?

## Your turn

In `question_check.py`, change `ASKED` to `[1, 2, 3]` and run it. Guess first: after one question, who wins? Then look at which question
the model asks first, with `Interview(...).model_order()[0]`.

It worked if you can say why the order we wrote has a head start.

## Next

Fix the table itself. For one patient, Daniel, replace the dataset's counts with numbers from published studies, the way `labs.py` does for
troponin, and include the physical exam. Small, explainable, and every number has a source. It needs a team decision (SCRUM-51).

## Answers

1. It was measured on patients who follow the dataset's rules. Ours don't.
2. What a simple method gets on the same 20 patients. Here, a normal order gets 10.
3. From the training data, where none of the 1,056 asthma patients say it. It learned a gap in the data as if it were a fact.
