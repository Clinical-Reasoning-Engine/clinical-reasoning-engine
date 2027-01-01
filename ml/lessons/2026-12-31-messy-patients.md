# Lesson 3: 9 out of 10 on tidy patients, 3 out of 10 on messy ones

Dec 31, 2026 · `python improve.py`, step 1 · the same model as lessons 1 and 2, trained on 50,000 **real DDXPlus** training patients.
Tested on **10 new patients we wrote** (`messy_cases.py`). Run and written by Claude for Gor. **No medical review.**

## The question

Lesson 2's patients told textbook stories. What happens when they forget, say "I don't know", contradict themselves, or don't fit the
textbook? We wrote the 10 patients and saved them in Git before any model saw them.

## What happened

| Lesson 1 model | Tidy 10 (lesson 2) | Messy 10 |
| --- | --- | --- |
| Right on the first guess | 9 | **3** |
| Right in the top 3 | 10 | 7 |
| How sure it was, on average | 99% | 78% |

It got Ruth (heart attack), Gloria (unstable angina) and Amira (PSVT, a fast heart rhythm). It missed the other seven. Twice it was
over 90% sure and wrong.

## Why: follow Leo

Leo is 20. His chest started hurting out of nowhere, on the right, sharp, worse when he breathes in. Our label is a collapsed lung
(pneumothorax). The model was 97% sure of pneumonia. Two answers did it:

| Leo said | Collapsed lung patients in training | Pneumonia patients in training |
| --- | --- | --- |
| The pain is sharp | none | 52% |
| I coughed a couple of times | none | 81% |

None of the 458 collapsed-lung patients in our training data calls the pain "sharp" or coughs. So Leo looks impossible to the model.
Frank is the same story: his reflux feels like pressure, and every reflux patient in training describes it some other way.

## One new idea: distribution shift

Learn to drive in an empty parking lot and you can be perfect there. Then you meet traffic.

That's **distribution shift**: the patients you're tested on aren't like the ones you learned from. 99.65% was the parking lot. It's
one of the most common reasons models that look great in a paper fail in real use.

## Don't be fooled

- **We wrote these patients to be hard.** 3 of 10 isn't "the real accuracy" either. It shows where the model breaks.
- **Some labels can be argued with.** Ben's asthma hasn't been diagnosed yet, and Frank could worry any doctor. A medical person has to
  check them: `messy_cases_review.md`.
- **The app's students would meet both kinds of patient**, so we should always report both numbers.

## Check yourself

1. Same model, 99.65%, 90% and 30%. Which number is the true one?
2. Why did one cough matter so much for Leo?
3. Ruth has no chest pain at all, and the model still got her. What could that tell us, and what couldn't it?

## Your turn

Run `python improve.py` and pick another missed patient from step 1. In `messy_cases.py`, find the answer you think fooled the model.
Then copy the case into a new file, turn that one answer into `{}` (unknown), and score it again. Don't change `messy_cases.py`.

It worked if the right diagnosis moves up. If it doesn't, you've learned it was more than one answer.

## Next

Train the model on messy answers, so that one odd answer can't rule a diagnosis out. That's lesson 4.

## Answers

1. None of them alone. Each is true for the patients it was measured on. Say which patients every time.
2. In training, no collapsed-lung patient ever coughs, so the model treats a cough as near proof against it.
3. That it can work without the classic clue. But it's one patient, so it could be luck.
