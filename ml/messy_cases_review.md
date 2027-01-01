# Our 10 messier test cases, for a medical reviewer

**Not medically reviewed yet.** Made-up patients, written by Claude for the team. For testing a student
project's model, never for real patients and never for training the model.
`python messy_cases.py` makes this page; change `messy_cases.py`, not this.

For each patient, please check: **does the diagnosis fit the answers best, and is anything unrealistic?**

## 1. Ruth Abernathy, 78-year-old woman

**Our diagnosis:** Possible NSTEMI / STEMI. **Easy to mix up with:** Influenza, Pneumonia.

- *What brings you in?* I feel terrible. Weak as a kitten, and sick to my stomach since this morning.
- *Any pain?* No, no pain. My jaw aches, but that's my teeth.
- *Short of breath?* Just getting to the bathroom does me in.
- *Any sweating?* I went all clammy.
- *Fever or cough?* No.
- *Diabetes? Blood pressure?* Diabetes, yes. I take a little white pill, don't ask me why.
- *Ever had a heart attack?* Not that anyone told me.
- *Do you smoke?* Never.

**Please check:**

- [ ] A heart attack without chest pain: is this a fair picture of one in an older woman with diabetes?

## 2. Arthur Quill, 84-year-old man

**Our diagnosis:** Pneumonia. **Easy to mix up with:** Acute COPD exacerbation / infection, Influenza.

- *What brings you in?* My daughter made me come. She says I've been muddled since yesterday.
- *Any cough?* A bit.
- *Bringing anything up?* Couldn't tell you. I swallow it.
- *Any fever?* No, I'm freezing. I can't stop shivering.
- *Short of breath?* I suppose so, yes.
- *Any pain?* No.
- *Eating? Getting about?* Not hungry. I've stayed in bed.
- *Do you smoke? Any lung disease?* Gave up in '85. Nobody's told me so.
- *Any leg swelling?* I haven't looked.

**Please check:**

- [ ] Pneumonia with confusion and no fever: is this realistic at 84?

## 3. Jamal Whitaker, 36-year-old man

**Our diagnosis:** Pulmonary embolism. **Easy to mix up with:** Spontaneous rib fracture, Spontaneous pneumothorax.

- *What brings you in?* I think I pulled something at the gym. It's my left side, round to the back.
- *What does it feel like?* It stabs me when I breathe in.
- *Does moving make it worse?* Maybe? I don't know.
- *Short of breath?* Not really. Only getting dressed, but I'm out of shape.
- *Is your heart racing?* I haven't noticed.
- *Any cough or fever?* No.
- *Any leg swelling?* My calf's tight. That's the gym too, I guess.
- *Surgery lately? Trips abroad?* No. I just drove ten hours back from Denver.
- *Ever had a clot, or a collapsed lung?* Not me. My brother had a clot.
- *Do you smoke?* No.

**Please check:**

- [ ] DDXPlus can't record the long drive or his brother's clot. Is a lung clot still the best answer without them?

## 4. Gloria Bennett, 57-year-old woman

**Our diagnosis:** Unstable angina. **Easy to mix up with:** Stable angina, Possible NSTEMI / STEMI.

- *Are you in pain?* It's not pain. It's pressure. It's probably stress.
- *Where is it?* Here, in the middle.
- *What does it feel like?* Heavy.
- *Does it go anywhere?* My left arm goes heavy too.
- *Does rest help?* It goes when I sit down. Mostly. This morning I hadn't even got up yet.
- *Is it getting worse?* I don't keep track.
- *Sweating, nausea, short of breath?* A bit queasy. That's all.
- *Any medical conditions?* Cholesterol, but I stopped the pills. No diabetes. My blood pressure's only high at the doctor's.
- *Heart trouble, you or your family?* Not me. My dad had a heart attack at 48.
- *Do you smoke?* Only socially.

**Please check:**

- [ ] She can't say whether it's getting worse. Is one episode in bed enough to call it unstable?

## 5. Stanley Kowal, 72-year-old man

**Our diagnosis:** Stable angina. **Easy to mix up with:** Acute pulmonary edema, Unstable angina.

- *What brings you in?* I lose my breath walking the dog up the hill. I stop, it stops.
- *Any pain with it?* No. Well, a tightness, maybe.
- *Ever when you're resting?* Never.
- *Is it getting worse?* Same as last year. My wife says it's worse.
- *Worse lying down? Leg swelling?* No, neither.
- *Any cough or wheezing?* No.
- *Any medical conditions?* Blood pressure, diabetes. I had a stent put in for angina five years ago.
- *Do you smoke?* Not since the stent.

**Please check:**

- [ ] Angina felt mostly as breathlessness: would you accept this label, or want heart failure ruled out first?

## 6. Leo Tanaka, 20-year-old man

**Our diagnosis:** Spontaneous pneumothorax. **Easy to mix up with:** Pulmonary embolism, Pericarditis.

- *What brings you in?* My chest started hurting out of nowhere. I was on the couch, gaming.
- *Where, and what is it like?* On the right. Sharp.
- *Worse when you breathe in?* Yes.
- *Short of breath?* A little. Yeah.
- *Any cough or fever?* I coughed a couple of times. No fever.
- *Do you smoke?* I vape. Does that count?
- *Has anyone in your family had a collapsed lung?* No idea. I can ask my mom.
- *Has it happened to you before?* No.
- *Leg swelling? Asthma?* No.
- *Are you underweight?* I'm six three and skinny. I've never checked.

**Please check:**

- [ ] Should vaping be recorded as smoking here? We left it unknown.

## 7. Ben Alvarado, 19-year-old man

**Our diagnosis:** Bronchospasm / acute asthma exacerbation. **Easy to mix up with:** Bronchitis, URTI, GERD.

- *What brings you in?* A cough that won't quit. Three weeks, mostly at night.
- *Anything coming up? Any fever?* No and no.
- *Short of breath?* Sometimes, at soccer. I don't know if that's normal.
- *Any wheezing?* Not that I've heard. My roommate says I squeak.
- *Do you have asthma?* Nobody's ever said so.
- *Any allergies?* Cats and dust set me off.
- *Asthma in the family?* My mom has an inhaler. Not sure what for.
- *Any pain? Heartburn?* No.
- *Do you smoke?* No.

**Please check:**

- [ ] Asthma that hasn't been diagnosed yet, mostly a cough: is the label fair from these answers alone?

## 8. Dolores Finch, 64-year-old woman

**Our diagnosis:** Acute COPD exacerbation / infection. **Easy to mix up with:** Bronchitis, Pneumonia.

- *What brings you in?* A chest cold I can't shake. I'm coughing up muck.
- *Short of breath?* Yes. Mind you, stairs have been hard for two years.
- *Any wheezing?* At night, a bit.
- *Do you have COPD?* No, it's just a smoker's cough.
- *Do you smoke?* I quit. Well, I'm down to five a day.
- *Any fever?* I felt hot. I didn't check.
- *Any pain?* No.
- *Any leg swelling?* My ankles puff up by evening.
- *Ever had pneumonia?* Once, years ago.

**Please check:**

- [ ] She says no to COPD because nobody has tested her. Is a COPD flare-up still the best answer?

## 9. Amira Nasser, 27-year-old woman

**Our diagnosis:** PSVT. **Easy to mix up with:** Panic attack, Atrial fibrillation.

- *What happened?* My heart just took off. It's like a switch.
- *Is the beat regular?* Regular, I think. Just ridiculously fast.
- *Do you feel anxious?* Well, now I do!
- *Did you think you might die?* For a second, honestly, yes.
- *Dizzy? Short of breath?* Both.
- *Any pain?* No, just pounding.
- *Any tingling?* Maybe my fingers? I'm not sure.
- *Sweating?* No.
- *Coffee? Energy drinks?* Both. I work nights.
- *Thyroid problems?* I've never been tested.
- *Anxiety in the past? Any drugs?* No and no.

**Please check:**

- [ ] Can this be told from a panic attack without a heart tracing (ECG)?

## 10. Frank Delgado, 54-year-old man

**Our diagnosis:** GERD. **Easy to mix up with:** Unstable angina, Possible NSTEMI / STEMI.

- *What brings you in?* Pressure in my chest last night. I thought it was a heart attack.
- *Where, and what is it like?* Dead center. Heavy. It didn't go anywhere.
- *Any burning up to your throat?* Not burning. A sour taste once, maybe.
- *Was it after eating?* We'd had pizza. But I always eat pizza.
- *Does position matter?* Lying down made it worse. I slept in the chair.
- *Worse when you're active, better with rest?* No, I mowed the lawn today and was fine.
- *Sweating, nausea, short of breath?* I was sweating, but I was scared. A bit sick. Breathing was fine.
- *Any medical conditions?* Blood pressure. I'm heavy. Cholesterol, no idea. My heart's fine.
- *Reflux or a hernia before?* A doctor said something like that once.
- *Do you smoke?* No.

**Please check:**

- [ ] Is it right to label this reflux, or is the honest answer 'rule out the heart first'?
