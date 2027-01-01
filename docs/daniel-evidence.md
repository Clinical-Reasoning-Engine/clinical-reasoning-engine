# Daniel's evidence table

Could a live "odds engine" for Daniel Ortiz run on published numbers? This lists every question and exam step in his case, and what
studies say each one is worth. It helps the team vote (SCRUM-51). **Nothing here is built or in the app.**

**Not medically reviewed.** Researched by Claude on January 1, 2027, mostly from abstracts, review tables and search excerpts, not full
papers. Open the source and check the number before using it.

## How to read a number

It's a **likelihood ratio (LR)**: how much an answer moves the odds.

- **Above 1:** the diagnosis gets more likely. 2 is a small push, 5 a good one, 10 a strong one.
- **About 1:** the answer tells you almost nothing.
- **Below 1:** less likely. 0.3 is a good push away.

**ACS** (acute coronary syndrome) means a heart attack or unstable angina.

## The answer

**Yes, but not the way we planned it.** Out of 35 questions and exam steps:

| | How many |
| --- | --- |
| A number that fits Daniel's answer | 9 |
| Part of a number | 13 |
| None found | 10 |
| Not a clue about the diagnosis | 3 |

1. **Don't ask the history to separate a heart attack from unstable angina.** Two reviews say they often can't be told apart from
   the story ([1][s1], [2][s2]). Treat them as one (ACS) until the ECG and troponin. Our trained model failed on exactly this.
2. **Show one dial per diagnosis, not one pie.** Every study answers a yes or no question, such as "ACS or not?" or "lung clot or
   not?". Their numbers can't be added up into percentages that total 100%.
3. **The usual gap is the "no".** Most studies say what a finding is worth when it's there. Daniel says no a lot, and we rarely found
   that number. The full papers may have it, so try the CSUN library.
4. **Most single answers are weak.** The strongest clues are the ECG and troponin. That's a good lesson for students.

## History (23)

| Daniel said | Number | What it's about | Status |
| --- | --- | --- | --- |
| It started on the stairs | 1.5 to 1.8; an older review has 2.4 | ACS, pain with exertion ([3][s3], [4][s4]) | Found |
| Down his left arm and into his jaw | Left arm 1.3 (1.2–1.4), jaw or neck 1.5 (1.3–1.8) | ACS ([3][s3]) | Found |
| Breathing, moving and pressing don't change it | If breathing did: 0.35 to 0.61 | ACS ([3][s3]) | Part: no number for "no" |
| 8 out of 10 | Severe pain 1.68 (1.40–2.02); another summary says severity doesn't matter | ACS ([5][s5], [6][s6]) | Part: sources disagree |
| Two weeks of tightness on the stairs | Change in the last 24 hours 2.0 (1.6–2.4) | ACS ([7][s7]) | Part: his is two weeks |
| Sweating, nausea, short of breath | 1.3 to 1.4, 0.92 to 1.1, 1.2 | ACS ([3][s3]) | Found |
| Pressure, not sharp | 1.3 to 1.4 | Heart attack ([4][s4]) | Found |
| Constant for two hours | – | | None found |
| No fever or colds | – | | None found |
| Diabetes, high cholesterol, high blood pressure | 1.4, 1.3, 1.2 | ACS ([3][s3]) | Found |
| Stopped his statin | – | | None found |
| No allergies | | | Not a clue |
| His dad's heart attack at 52 | 1.0 (0.9–1.2) | ACS, family history ([3][s3]) | Found |
| Work and home | | | Not a clue |
| A pack a day for 30 years | 1.1 (0.9–1.3) | ACS, any tobacco ([3][s3]) | Found |
| A couple of beers | | | Not a clue |
| No drugs | – | | None found |
| No leg swelling | If swollen: 2.11 | Lung clot ([8][s8]) | Part: no number for "no" |
| No long trips | – | | None found |
| No bed rest | The review says features it doesn't list were near 1 | Lung clot ([8][s8]) | Part |
| Nothing in his back, no tearing | – | | None found |
| Lightheaded, didn't pass out | If he had: 2.38 for a clot, 0.55 for ACS | ([8][s8], [3][s3]) | Part: no number for "no" |
| No heartburn | If yes 2.15, if no 0.74 | Reflux ([9][s9]) | Part: only in people whose pain wasn't from the heart |

**Worth a look: smoking and family history are close to 1.** They raise the risk of heart disease over a lifetime, but say little about
whether *this* pain is a heart attack. In one study, even four or five risk factors only gave 1.2 in people over 65 ([10][s10]).
Daniel's case marks both as key questions. That can still be right, but ask the medical reviewer.

## Physical exam (12)

| Finding in Daniel's case | Number | What it's about | Status |
| --- | --- | --- | --- |
| Pale and sweating | 6.39 (4.38–9.33), one study; two others found 1.4 | Heart attack ([5][s5]) | Found |
| Neck veins not raised | If raised: 5.1 (3.2–7.9) | Heart failure, in breathless patients ([11][s11]) | Part: no number for "no" |
| Neck arteries: no bruits | – | | None found |
| Heart sounds normal, no murmur, no rub | Extra sound (S3) 3.2, murmur 1.4. A rub is heard in 18% to 84% of pericarditis | Heart attack ([5][s5]), dissection ([12][s12]), pericarditis ([13][s13]) | Part: no number for "no" |
| Apex beat normal | – | | None found |
| Lungs clear | If crackles: 2.8 (1.9–4.1) | Heart failure, in breathless patients ([11][s11]) | Part: no number for "no" |
| Tapping the chest: normal | – | | None found |
| Chest wall not tender | If tender 0.28 (0.14–0.54), if not 1.2 (1.0–1.2) | ACS ([3][s3], [14][s14]) | Found |
| Belly soft | – | | None found |
| Same blood pressure in both arms | If different: 5.7 | Aortic dissection ([12][s12]) | Part: no number for "no" |
| Strong, equal pulses | The same 5.7. Use it once, not twice | Aortic dissection ([12][s12]) | Part: no number for "no" |
| Legs not swollen | If swollen: 2.11 for a clot, 2.3 for heart failure | ([8][s8], [11][s11]) | Part: no number for "no" |

## Tests (the 3 in his answer key)

| Result | Number | What it's about |
| --- | --- | --- |
| ECG: ST depression | 5.3 (2.1–8.6) | ACS ([15][s15]) |
| ECG: T-wave inversion | 1.8 (1.3–2.7) | ACS ([3][s3]). Same test as above, so don't count both in full |
| Troponin rising on the repeat | About 12 | Heart attack. See the limits in `ml/labs.py` |
| Chest X-ray: normal mediastinum | 0.3 (0.2–0.4) | Aortic dissection ([12][s12]) |

We didn't research his other six tests.

## What it would look like for Daniel

About 10% of people with sudden chest pain have ACS ([15][s15]), so that's the start. Multiplying the numbers above, and using each kind
of clue once (jaw 1.5, exertion 1.5, sweating 1.3, breathless 1.2, not tender 1.2):

| After | Chance of ACS |
| --- | --- |
| Before any question | 10% |
| His story and exam | about 32% |
| The ECG | about 71% |

**Counting every clue changes it a lot.** Add his left arm, diabetes, cholesterol, blood pressure, smoking and the worsening, all at full
value, and the story and exam alone give about 75%. Those clues overlap, so that's too sure. This is the biggest risk in building it.

This is arithmetic to show the idea. It isn't a real risk for anyone.

## If the team says yes

1. Get the full papers, starting with [15][s15] and [8][s8], and fill in the "no" numbers.
2. Ask a medical person which clues overlap and should count once.
3. Choose the numbers and lock them in Git **before** looking at what the engine says about Daniel.
4. Build one dial (ACS), then lung clot and dissection.

## Sources

[s1]: https://pmc.ncbi.nlm.nih.gov/articles/PMC81024
[s2]: https://hmpgloballearningnetwork.com/site/jic/articles/risk-stratification-patients-unstable-angina-and-non-st-segment-elevation-myocardial
[s3]: https://thennt.com/lr/acute-coronary-syndrome/
[s4]: https://www.rcemlearning.co.uk/modules/acute-coronary-syndromes/lessons/clinical-presentation-3/topic/classical-presentation/
[s5]: https://westjem.com/articles/utility-of-the-history-and-physical-examination-in-the-detection-of-acute-coronary-syndromes-in-emergency-department-patients.html
[s6]: https://www.aliem.com/chest-pain-value-of-good-history/
[s7]: https://pmc.ncbi.nlm.nih.gov/articles/PMC4885904/table/t2
[s8]: https://pesquisa.bvsalud.org/bvsdip/resource/pt/mdl-18089542
[s9]: https://bmcmedicine.biomedcentral.com/articles/10.1186/1741-7015-11-239/tables/2
[s10]: https://evidence.unboundmedicine.com/evidence/pview/infoPOEMs/426331/all/Presence%20of%20risk%20factors%20doesn%27t%20predict%20acute%20coronary%20syndrome
[s11]: https://the-hospitalist.org/hospitalist/article/123098/medical-errors-appropriate-dress-physicians-blood-cultures-pneumonia-pts/2
[s12]: https://read.qxmd.com/read/11980527/does-this-patient-have-an-acute-thoracic-aortic-dissection
[s13]: https://www.aafp.org/afp/2024/0500/acute-pericarditis.html
[s14]: https://www.aafp.org/afp/2018/0801/od2
[s15]: https://pubmed.ncbi.nlm.nih.gov/26547467/

| # | Source | Who was in it |
| --- | --- | --- |
| [1][s1], [2][s2] | Two reviews of unstable angina and heart attacks | – |
| [3][s3] | TheNNT, a summary of likelihood ratios for ACS. We read it in search excerpts; the page itself didn't load | Emergency patients with chest pain |
| [4][s4] | Royal College of Emergency Medicine learning page, with numbers from three reviews | Suspected heart attack |
| [5][s5] | Dezman, Mattu and Body, West J Emerg Med, 2017 | Emergency patients, several studies |
| [6][s6] | ALiEM, a summary of five papers | – |
| [7][s7] | Table adapted from a review of chest pain | Suspected ACS |
| [8][s8] | West and others, QJM, 2007 | 5,997 people with a suspected lung clot, 18 studies |
| [9][s9] | Wertli and others, BMC Medicine, 2013 | Chest pain **not** from the heart |
| [10][s10] | Summary of Han and others, Ann Emerg Med, 2007 | 10,806 emergency patients |
| [11][s11] | Summary of Wang and others, JAMA, 2005 | Breathless emergency patients |
| [12][s12] | Klompas, JAMA, 2002 | 21 studies of aortic dissection |
| [13][s13] | American Family Physician, 2024 | People with pericarditis |
| [14][s14] | American Family Physician, 2018, citing [15][s15] | Emergency patients with chest pain |
| [15][s15] | Fanaroff and others, JAMA, 2015. The main paper to get | Emergency patients with suspected ACS |
