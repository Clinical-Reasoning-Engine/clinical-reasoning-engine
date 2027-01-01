"""Ten harder test cases: patients who forget, aren't sure, contradict themselves, or don't fit the textbook.

    python messy_cases.py     rewrites messy_cases_review.md, the page for a medical reviewer

NOT MEDICALLY REVIEWED. Written by Claude for the team, from general knowledge. Nothing is copied from
school material or from DDXPlus patients. Educational use only.

FOR TESTING ONLY, like our_cases.py. Never train on these patients, and never tune the model on them.

An answer that settles nothing ("I don't know", or yes and no at once) has an empty {}: the question stays
unknown. A wrong answer is kept as the patient gave it, because that is what a student would hear.
"""

from __future__ import annotations

from pathlib import Path

from our_cases import MIDDLE, Case, choose, no, review_page, yes

REVIEW_PAGE = Path(__file__).resolve().parent / "messy_cases_review.md"

MESSY_CASES = [
    Case(
        "Ruth Abernathy",
        78,
        "F",
        "Possible NSTEMI / STEMI",
        "Influenza, Pneumonia",
        [
            (
                "What brings you in?",
                "I feel terrible. Weak as a kitten, and sick to my stomach since this morning.",
                yes("E_88", "E_148"),
            ),
            ("Any pain?", "No, no pain. My jaw aches, but that's my teeth.", yes("E_38") | no("E_14")),
            ("Short of breath?", "Just getting to the bathroom does me in.", yes("E_66", "E_64")),
            ("Any sweating?", "I went all clammy.", yes("E_50")),
            ("Fever or cough?", "No.", no("E_91", "E_201")),
            ("Diabetes? Blood pressure?", "Diabetes, yes. I take a little white pill, don't ask me why.", yes("E_69")),
            ("Ever had a heart attack?", "Not that anyone told me.", no("E_105")),
            ("Do you smoke?", "Never.", no("E_79")),
        ],
        ["A heart attack without chest pain: is this a fair picture of one in an older woman with diabetes?"],
    ),
    Case(
        "Arthur Quill",
        84,
        "M",
        "Pneumonia",
        "Acute COPD exacerbation / infection, Influenza",
        [
            (
                "What brings you in?",
                "My daughter made me come. She says I've been muddled since yesterday.",
                yes("E_39"),
            ),
            ("Any cough?", "A bit.", yes("E_201")),
            ("Bringing anything up?", "Couldn't tell you. I swallow it.", {}),
            ("Any fever?", "No, I'm freezing. I can't stop shivering.", no("E_91") | yes("E_94")),
            ("Short of breath?", "I suppose so, yes.", yes("E_66")),
            ("Any pain?", "No.", no("E_53")),
            ("Eating? Getting about?", "Not hungry. I've stayed in bed.", yes("E_32", "E_88")),
            (
                "Do you smoke? Any lung disease?",
                "Gave up in '85. Nobody's told me so.",
                yes("E_191") | no("E_79", "E_123"),
            ),
            ("Any leg swelling?", "I haven't looked.", {}),
        ],
        ["Pneumonia with confusion and no fever: is this realistic at 84?"],
    ),
    Case(
        "Jamal Whitaker",
        36,
        "M",
        "Pulmonary embolism",
        "Spontaneous rib fracture, Spontaneous pneumothorax",
        [
            (
                "What brings you in?",
                "I think I pulled something at the gym. It's my left side, round to the back.",
                yes("E_53") | choose("E_55", "V_56", "V_171"),
            ),
            (
                "What does it feel like?",
                "It stabs me when I breathe in.",
                choose("E_54", "V_192") | yes("E_220"),
            ),
            ("Does moving make it worse?", "Maybe? I don't know.", {}),
            ("Short of breath?", "Not really. Only getting dressed, but I'm out of shape.", no("E_66") | yes("E_64")),
            ("Is your heart racing?", "I haven't noticed.", {}),
            ("Any cough or fever?", "No.", no("E_201", "E_91")),
            ("Any leg swelling?", "My calf's tight. That's the gym too, I guess.", {}),
            ("Surgery lately? Trips abroad?", "No. I just drove ten hours back from Denver.", no("E_196", "E_204")),
            ("Ever had a clot, or a collapsed lung?", "Not me. My brother had a clot.", no("E_109", "E_21")),
            ("Do you smoke?", "No.", no("E_79")),
        ],
        [
            "DDXPlus can't record the long drive or his brother's clot. Is a lung clot still the best answer without them?"
        ],
    ),
    Case(
        "Gloria Bennett",
        57,
        "F",
        "Unstable angina",
        "Stable angina, Possible NSTEMI / STEMI",
        [
            ("Are you in pain?", "It's not pain. It's pressure. It's probably stress.", {}),
            ("Where is it?", "Here, in the middle.", choose("E_55", *MIDDLE)),
            ("What does it feel like?", "Heavy.", choose("E_54", "V_183")),
            ("Does it go anywhere?", "My left arm goes heavy too.", choose("E_57", "V_31")),
            (
                "Does rest help?",
                "It goes when I sit down. Mostly. This morning I hadn't even got up yet.",
                yes("E_218", "E_14"),
            ),
            ("Is it getting worse?", "I don't keep track.", {}),
            ("Sweating, nausea, short of breath?", "A bit queasy. That's all.", yes("E_148") | no("E_50", "E_66")),
            (
                "Any medical conditions?",
                "Cholesterol, but I stopped the pills. No diabetes. My blood pressure's only high at the doctor's.",
                yes("E_71") | no("E_69"),
            ),
            (
                "Heart trouble, you or your family?",
                "Not me. My dad had a heart attack at 48.",
                no("E_105") | yes("E_225"),
            ),
            ("Do you smoke?", "Only socially.", yes("E_79")),
        ],
        ["She can't say whether it's getting worse. Is one episode in bed enough to call it unstable?"],
    ),
    Case(
        "Stanley Kowal",
        72,
        "M",
        "Stable angina",
        "Acute pulmonary edema, Unstable angina",
        [
            (
                "What brings you in?",
                "I lose my breath walking the dog up the hill. I stop, it stops.",
                yes("E_66", "E_218"),
            ),
            ("Any pain with it?", "No. Well, a tightness, maybe.", {}),
            ("Ever when you're resting?", "Never.", no("E_14")),
            ("Is it getting worse?", "Same as last year. My wife says it's worse.", {}),
            ("Worse lying down? Leg swelling?", "No, neither.", no("E_217", "E_151")),
            ("Any cough or wheezing?", "No.", no("E_201", "E_214")),
            (
                "Any medical conditions?",
                "Blood pressure, diabetes. I had a stent put in for angina five years ago.",
                yes("E_104", "E_69", "E_105"),
            ),
            ("Do you smoke?", "Not since the stent.", yes("E_191") | no("E_79")),
        ],
        ["Angina felt mostly as breathlessness: would you accept this label, or want heart failure ruled out first?"],
    ),
    Case(
        "Leo Tanaka",
        20,
        "M",
        "Spontaneous pneumothorax",
        "Pulmonary embolism, Pericarditis",
        [
            (
                "What brings you in?",
                "My chest started hurting out of nowhere. I was on the couch, gaming.",
                yes("E_53", "E_14"),
            ),
            (
                "Where, and what is it like?",
                "On the right. Sharp.",
                choose("E_55", "V_55") | choose("E_54", "V_192"),
            ),
            ("Worse when you breathe in?", "Yes.", yes("E_220")),
            ("Short of breath?", "A little. Yeah.", yes("E_66")),
            ("Any cough or fever?", "I coughed a couple of times. No fever.", yes("E_201") | no("E_91")),
            ("Do you smoke?", "I vape. Does that count?", {}),
            ("Has anyone in your family had a collapsed lung?", "No idea. I can ask my mom.", {}),
            ("Has it happened to you before?", "No.", no("E_21")),
            ("Leg swelling? Asthma?", "No.", no("E_151", "E_124")),
            ("Are you underweight?", "I'm six three and skinny. I've never checked.", {}),
        ],
        ["Should vaping be recorded as smoking here? We left it unknown."],
    ),
    Case(
        "Ben Alvarado",
        19,
        "M",
        "Bronchospasm / acute asthma exacerbation",
        "Bronchitis, URTI, GERD",
        [
            (
                "What brings you in?",
                "A cough that won't quit. Three weeks, mostly at night.",
                yes("E_201", "E_219"),
            ),
            ("Anything coming up? Any fever?", "No and no.", no("E_77", "E_91")),
            ("Short of breath?", "Sometimes, at soccer. I don't know if that's normal.", {}),
            ("Any wheezing?", "Not that I've heard. My roommate says I squeak.", {}),
            ("Do you have asthma?", "Nobody's ever said so.", no("E_124")),
            ("Any allergies?", "Cats and dust set me off.", yes("E_226")),
            ("Asthma in the family?", "My mom has an inhaler. Not sure what for.", {}),
            ("Any pain? Heartburn?", "No.", no("E_53", "E_173")),
            ("Do you smoke?", "No.", no("E_79")),
        ],
        ["Asthma that hasn't been diagnosed yet, mostly a cough: is the label fair from these answers alone?"],
    ),
    Case(
        "Dolores Finch",
        64,
        "F",
        "Acute COPD exacerbation / infection",
        "Bronchitis, Pneumonia",
        [
            ("What brings you in?", "A chest cold I can't shake. I'm coughing up muck.", yes("E_201", "E_77")),
            (
                "Short of breath?",
                "Yes. Mind you, stairs have been hard for two years.",
                yes("E_66", "E_64"),
            ),
            ("Any wheezing?", "At night, a bit.", yes("E_214")),
            ("Do you have COPD?", "No, it's just a smoker's cough.", no("E_123", "E_72")),
            ("Do you smoke?", "I quit. Well, I'm down to five a day.", yes("E_79")),
            ("Any fever?", "I felt hot. I didn't check.", {}),
            ("Any pain?", "No.", no("E_53")),
            ("Any leg swelling?", "My ankles puff up by evening.", yes("E_151") | choose("E_152", "V_34", "V_35")),
            ("Ever had pneumonia?", "Once, years ago.", yes("E_118")),
        ],
        ["She says no to COPD because nobody has tested her. Is a COPD flare-up still the best answer?"],
    ),
    Case(
        "Amira Nasser",
        27,
        "F",
        "PSVT",
        "Panic attack, Atrial fibrillation",
        [
            ("What happened?", "My heart just took off. It's like a switch.", yes("E_155")),
            ("Is the beat regular?", "Regular, I think. Just ridiculously fast.", no("E_164")),
            ("Do you feel anxious?", "Well, now I do!", yes("E_16")),
            (
                "Did you think you might die?",
                "For a second, honestly, yes.",
                yes("E_111"),
            ),
            ("Dizzy? Short of breath?", "Both.", yes("E_82", "E_66")),
            ("Any pain?", "No, just pounding.", no("E_53")),
            ("Any tingling?", "Maybe my fingers? I'm not sure.", {}),
            ("Sweating?", "No.", no("E_50")),
            ("Coffee? Energy drinks?", "Both. I work nights.", yes("E_35", "E_60")),
            ("Thyroid problems?", "I've never been tested.", {}),
            ("Anxiety in the past? Any drugs?", "No and no.", no("E_81", "E_62")),
        ],
        ["Can this be told from a panic attack without a heart tracing (ECG)?"],
    ),
    Case(
        "Frank Delgado",
        54,
        "M",
        "GERD",
        "Unstable angina, Possible NSTEMI / STEMI",
        [
            (
                "What brings you in?",
                "Pressure in my chest last night. I thought it was a heart attack.",
                yes("E_53"),
            ),
            (
                "Where, and what is it like?",
                "Dead center. Heavy. It didn't go anywhere.",
                choose("E_55", *MIDDLE) | choose("E_54", "V_183") | no("E_57"),
            ),
            ("Any burning up to your throat?", "Not burning. A sour taste once, maybe.", {}),
            ("Was it after eating?", "We'd had pizza. But I always eat pizza.", {}),
            ("Does position matter?", "Lying down made it worse. I slept in the chair.", yes("E_217")),
            ("Worse when you're active, better with rest?", "No, I mowed the lawn today and was fine.", no("E_218")),
            (
                "Sweating, nausea, short of breath?",
                "I was sweating, but I was scared. A bit sick. Breathing was fine.",
                yes("E_50", "E_148") | no("E_66"),
            ),
            (
                "Any medical conditions?",
                "Blood pressure. I'm heavy. Cholesterol, no idea. My heart's fine.",
                yes("E_104", "E_70") | no("E_105"),
            ),
            ("Reflux or a hernia before?", "A doctor said something like that once.", {}),
            ("Do you smoke?", "No.", no("E_79")),
        ],
        ["Is it right to label this reflux, or is the honest answer 'rule out the heart first'?"],
    ),
]


if __name__ == "__main__":
    REVIEW_PAGE.write_text(review_page(MESSY_CASES, "Our 10 messier test cases", "messy_cases.py"), encoding="utf-8")
    print(f"Wrote {REVIEW_PAGE.name}")
