# Our 10 test cases, for a medical reviewer

**Not medically reviewed yet.** Made-up patients, written by Claude for the team. For testing a student
project's model, never for real patients and never for training the model.
`python our_cases.py` makes this page; change `our_cases.py`, not this.

For each patient, please check: **does the diagnosis fit the answers best, and is anything unrealistic?**

## 1. Daniel Ortiz, 58-year-old man

**Our diagnosis:** Possible NSTEMI / STEMI. **Easy to mix up with:** Unstable angina.

- *Are you in pain?* I've got this pain in my chest.
- *Where is it?* Right in the middle of my chest.
- *What does it feel like?* Like a heavy weight sitting on my chest.
- *Does it go anywhere?* Down my left arm and up into my jaw.
- *Sweating, nausea, short of breath?* I broke out in a cold sweat and felt sick to my stomach. I'm a bit short of breath too.
- *Does rest help? Did it get worse lately?* Resting didn't help. For two weeks I've had a tight feeling on the stairs that went away with rest. Not today.
- *Worse when you breathe in or move?* No, that doesn't change it.
- *Any medical conditions?* High blood pressure, type 2 diabetes and high cholesterol. Never had heart problems that I know of.
- *Do you smoke? Any drugs?* About a pack a day for 30 years. Drugs, never.
- *Fever? Swelling? Long trips? Bed rest?* No to all of those.

**Please check:**

- [ ] Without an ECG and troponin, can anyone tell this from unstable angina? The model never sees them.
- [ ] For two weeks rest relieved the tightness, but not today. We answered for today.

## 2. Helen Marsh, 67-year-old woman

**Our diagnosis:** Stable angina. **Easy to mix up with:** Unstable angina.

- *What brings you in?* My chest goes tight walking up the hill from the bus. I stand still and it's gone in two minutes.
- *Where is it?* Here, in the middle.
- *What does it feel like?* Heavy. Like somebody leaning on me.
- *Does it go anywhere?* My left shoulder, now and then.
- *Has it changed? Ever at rest?* No, it's been the same hill and the same feeling since spring. Never when I'm sitting.
- *Sweating or nausea with it?* No, neither.
- *Worse when you breathe in?* No.
- *Burning after meals?* No, food doesn't bother me.
- *Any medical conditions?* Tablets for blood pressure and cholesterol. No diabetes, and never a heart attack.
- *Do you smoke?* I gave it up ten years ago.

**Please check:**

- [ ] She has never been told she has angina, so we answered no to 'heart attack or angina before'.

## 3. Victor Osei, 62-year-old man

**Our diagnosis:** Unstable angina. **Easy to mix up with:** Possible NSTEMI / STEMI.

- *What brings you in?* Tightness in my chest. It used to take two flights of stairs. Now walking to the kitchen does it.
- *Does rest help? Ever at rest?* It eases if I sit down. But last night it came while I was watching TV, for about ten minutes.
- *Where is it?* The middle of my chest.
- *What does it feel like?* Heavy and tight.
- *Does it go anywhere?* Up to my jaw.
- *Sweating, nausea, short of breath?* A little short of breath when it comes. No sweating, and I don't feel sick.
- *Worse when you breathe in?* No.
- *Any medical conditions?* Diabetes and high blood pressure. They told me I had angina two years ago. My cholesterol is fine.
- *Do you smoke? Any drugs?* Half a pack a day. No drugs.

**Please check:**

- [ ] Is this clearly unstable angina, or would it need a normal troponin first, like Daniel?
- [ ] Pain with effort that eases with rest, plus one episode at rest: we answered yes to both.

## 4. Noah Lindqvist, 29-year-old man

**Our diagnosis:** Pericarditis. **Easy to mix up with:** Possible NSTEMI / STEMI.

- *What brings you in?* A sharp pain in my chest since yesterday morning.
- *Where is it?* Behind the breastbone and a bit to the left.
- *What does it feel like?* Sharp, like a knife.
- *Does it go anywhere?* The top of my left shoulder, by my neck.
- *Worse when you breathe in?* Yes, a deep breath really gets me.
- *Does position matter?* Lying flat is awful. Sitting up and leaning forward helps.
- *Worse when you're active, better with rest?* No, it's there either way.
- *Sweating, nausea, short of breath?* No, I'm breathing okay. None of that.
- *Fever or a recent illness?* I had a cold ten days ago. Last night I was 100.6.
- *Any cough?* Not anymore.
- *Any medical conditions? Had this before?* I'm healthy. Nothing like this before.
- *Do you smoke? Any drugs?* No and no.

**Please check:**

- [ ] Is 'top of the shoulder, by the neck' best matched to the trapezius muscle?

## 5. Renee Castillo, 44-year-old woman

**Our diagnosis:** Pulmonary embolism. **Easy to mix up with:** Pneumonia, Panic attack.

- *What brings you in?* I suddenly couldn't catch my breath this morning.
- *Any pain?* A sharp pain on the right side of my chest. It doesn't spread.
- *Worse when you breathe in?* Yes, every deep breath.
- *Any cough, mucus, blood or fever?* A small dry cough. No blood and no fever.
- *Is your heart racing?* Yes, it's pounding.
- *Any surgery lately? Were you up and about?* Knee surgery two weeks ago. I was stuck in bed for most of the first week.
- *Any swelling?* My right calf is puffy.
- *Ever had a clot, or cancer?* No, never.
- *Any medicines?* Just the birth control pill.
- *Asthma? Do you smoke?* No, neither.

**Please check:**

- [ ] Does the birth control pill count as 'currently take hormones'? We said yes.

## 6. Omar Haddad, 49-year-old man

**Our diagnosis:** GERD. **Easy to mix up with:** Stable angina, Pericarditis.

- *What brings you in?* A burning in my chest that climbs up to my throat. It leaves a sour taste.
- *Where is it?* Low down behind the breastbone, and the top of my stomach.
- *What does it feel like?* It burns.
- *What sets it off?* Big dinners. And lying down after. If I prop myself up it settles.
- *Worse when you're active, better with rest?* No, I can climb stairs fine.
- *Sweating or short of breath?* No.
- *Any cough?* A dry cough some nights.
- *Trouble swallowing, weight loss, black stools?* No, nothing like that. I've put weight on, if anything.
- *Any medical conditions?* My doctor says I'm well overweight. No diabetes, no blood pressure, no heart trouble.
- *Do you smoke or drink?* I don't smoke. A beer or two at the weekend.

**Please check:**

- [ ] Would you want an ECG at his age before calling this reflux?

## 7. Grace Whitlock, 71-year-old woman

**Our diagnosis:** Pneumonia. **Easy to mix up with:** Pulmonary embolism, Acute COPD exacerbation / infection.

- *What brings you in?* Four days of coughing, and it's bringing up yellow-green stuff. No blood.
- *Any fever?* Yes, 102 last night. I was shaking with chills.
- *Short of breath?* Yes, since yesterday.
- *Any pain?* A sharp pain low on my right side when I breathe in or cough.
- *How are you managing at home?* I'm wiped out. I can't do my usual things, and I don't feel like eating.
- *Any wheezing or a runny nose?* No.
- *Leg swelling? Surgery lately?* No and no.
- *Asthma or COPD? Do you smoke?* No lung problems. I never smoked.

**Please check:**

- [ ] DDXPlus has several overlapping questions on tiredness and appetite. We used one of each.

## 8. Maya Feldman, 23-year-old woman

**Our diagnosis:** Bronchospasm / acute asthma exacerbation. **Easy to mix up with:** Acute COPD exacerbation / infection, Panic attack.

- *What brings you in?* I can't get my breath, and I can hear myself whistling when I breathe out.
- *Any pain?* No, my chest is tight, but it doesn't hurt.
- *When is it worst?* At night. I've been up since three.
- *Any cough, mucus or fever?* A dry cough. No fever.
- *Asthma? Other attacks this year?* Yes, since I was little. This is my third one this year. I've never had to stay in hospital for it.
- *Any allergies?* Bad hay fever. So does my mom.
- *Been ill lately?* I caught a cold last weekend.
- *Do you smoke?* No.
- *Any tingling? Do you feel anxious?* No tingling. I'm fed up more than anxious.

**Please check:**

- [ ] Chest tightness without pain: we answered no to pain. Is that how a clinician would record it?

## 9. Walter Dunn, 69-year-old man

**Our diagnosis:** Acute COPD exacerbation / infection. **Easy to mix up with:** Pneumonia, Bronchospasm / acute asthma exacerbation.

- *What brings you in?* My breathing's got a lot worse in three days. Crossing the room wears me out.
- *Any cough or mucus?* I always cough, but there's twice as much coming up, and it's gone green. No blood.
- *Any wheezing?* Yes, when I breathe out.
- *Fever or chills?* No.
- *Any pain?* No.
- *Any lung problems?* COPD, for years. I had a flare-up last winter. I use a puffer.
- *Heart failure? Swollen legs?* No, neither.
- *Worse lying down?* No, it's the same.
- *Do you smoke?* A pack a day since I was twenty.

**Please check:**

- [ ] DDXPlus asks 'asthma, or ever used a bronchodilator' as one question. He uses an inhaler, so we said yes.

## 10. Chloe Ramirez, 31-year-old woman

**Our diagnosis:** Panic attack. **Easy to mix up with:** Pulmonary embolism, Bronchospasm / acute asthma exacerbation.

- *What happened?* I was in a packed store and my heart started racing. I really thought I was dying.
- *Short of breath?* Yes, I couldn't get enough air.
- *Any pain?* My chest cramped up, high in the middle. It didn't spread.
- *Worse when you breathe in?* No.
- *Sweating, dizzy, tingling?* All of it. My hands and feet went tingly, and around my mouth.
- *Did things feel unreal?* Yes, like I was watching myself from outside.
- *Cough or fever?* No.
- *Leg swelling? Surgery? Hormones or the pill?* No, none of those.
- *Asthma? Any stimulant drugs?* No.

**Please check:**

- [ ] What would you rule out before calling a first episode like this a panic attack?
