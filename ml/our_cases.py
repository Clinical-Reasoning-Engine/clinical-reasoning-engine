"""Our own test cases: patients we wrote, to check the model on people it didn't learn from.

    python our_cases.py       rewrites our_cases_review.md, the page for a medical reviewer

NOT MEDICALLY REVIEWED. Written by Claude for the team, from general knowledge. Nothing is copied from
school material or from DDXPlus patients. Educational use only.

FOR TESTING ONLY. Never train on these patients: a test the model has already seen proves nothing.

Each answer has what was asked, what the patient said, and the DDXPlus questions it settles. A question
we didn't ask isn't listed. The model then treats it as unknown, not as a "no".
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

import daniel

REVIEW_PAGE = Path(__file__).resolve().parent / "our_cases_review.md"

Findings = dict[str, list[str]]


def yes(*questions: str) -> Findings:
    return {q: [q] for q in questions}


def no(*questions: str) -> Findings:
    return {q: [] for q in questions}


def choose(question: str, *values: str) -> Findings:
    """For questions with a list of answers, like where it hurts: choose("E_55", "V_29")."""
    return {question: [f"{question}_@_{v}" for v in values]}


@dataclass
class Case:
    name: str
    age: int
    sex: str
    diagnosis: str  # the label, spelled the way DDXPlus spells it
    mixed_up_with: str
    answers: list[tuple[str, str, Findings]]  # asked, said, what it settles
    check: list[str] = field(default_factory=list)  # for a medical person

    @property
    def known(self) -> Findings:
        """Every DDXPlus question this patient answered, in one place."""
        return {q: found for _, _, findings in self.answers for q, found in findings.items()}


# The middle of the chest. DDXPlus only has "lower chest" and "upper chest", so we mark both, as in daniel.py.
MIDDLE = ("V_29", "V_101")

# Daniel's words come from his case file in the app. The matching lives in daniel.py, so there is one copy of it.
DANIEL_SAID = [
    "I've got this pain in my chest.",
    "Right in the middle of my chest.",
    "Like a heavy weight sitting on my chest.",
    "Down my left arm and up into my jaw.",
    "I broke out in a cold sweat and felt sick to my stomach. I'm a bit short of breath too.",
    "Resting didn't help. For two weeks I've had a tight feeling on the stairs that went away with rest. Not today.",
    "No, that doesn't change it.",
    "High blood pressure, type 2 diabetes and high cholesterol. Never had heart problems that I know of.",
    "About a pack a day for 30 years. Drugs, never.",
    "No to all of those.",
]

CASES = [
    Case(
        "Daniel Ortiz",
        58,
        "M",
        "Possible NSTEMI / STEMI",
        "Unstable angina",
        [(asked, said, f) for (asked, f), said in zip(daniel.ANSWERS, DANIEL_SAID, strict=True)],
        [
            "Without an ECG and troponin, can anyone tell this from unstable angina? The model never sees them.",
            "For two weeks rest relieved the tightness, but not today. We answered for today.",
        ],
    ),
    Case(
        "Helen Marsh",
        67,
        "F",
        "Stable angina",
        "Unstable angina",
        [
            (
                "What brings you in?",
                "My chest goes tight walking up the hill from the bus. I stand still and it's gone in two minutes.",
                yes("E_53", "E_218"),
            ),
            ("Where is it?", "Here, in the middle.", choose("E_55", *MIDDLE)),
            ("What does it feel like?", "Heavy. Like somebody leaning on me.", choose("E_54", "V_183")),
            ("Does it go anywhere?", "My left shoulder, now and then.", choose("E_57", "V_195")),
            (
                "Has it changed? Ever at rest?",
                "No, it's been the same hill and the same feeling since spring. Never when I'm sitting.",
                no("E_13", "E_14"),
            ),
            ("Sweating or nausea with it?", "No, neither.", no("E_50", "E_148")),
            ("Worse when you breathe in?", "No.", no("E_220")),
            ("Burning after meals?", "No, food doesn't bother me.", no("E_173", "E_215")),
            (
                "Any medical conditions?",
                "Tablets for blood pressure and cholesterol. No diabetes, and never a heart attack.",
                yes("E_104", "E_71") | no("E_69", "E_105"),
            ),
            ("Do you smoke?", "I gave it up ten years ago.", yes("E_191") | no("E_79")),
        ],
        ["She has never been told she has angina, so we answered no to 'heart attack or angina before'."],
    ),
    Case(
        "Victor Osei",
        62,
        "M",
        "Unstable angina",
        "Possible NSTEMI / STEMI",
        [
            (
                "What brings you in?",
                "Tightness in my chest. It used to take two flights of stairs. Now walking to the kitchen does it.",
                yes("E_53", "E_13"),
            ),
            (
                "Does rest help? Ever at rest?",
                "It eases if I sit down. But last night it came while I was watching TV, for about ten minutes.",
                yes("E_218", "E_14"),
            ),
            ("Where is it?", "The middle of my chest.", choose("E_55", *MIDDLE)),
            ("What does it feel like?", "Heavy and tight.", choose("E_54", "V_183")),
            ("Does it go anywhere?", "Up to my jaw.", choose("E_57", "V_121")),
            (
                "Sweating, nausea, short of breath?",
                "A little short of breath when it comes. No sweating, and I don't feel sick.",
                yes("E_66") | no("E_50", "E_148"),
            ),
            ("Worse when you breathe in?", "No.", no("E_220")),
            (
                "Any medical conditions?",
                "Diabetes and high blood pressure. They told me I had angina two years ago. My cholesterol is fine.",
                yes("E_69", "E_104", "E_105") | no("E_71"),
            ),
            ("Do you smoke? Any drugs?", "Half a pack a day. No drugs.", yes("E_79") | no("E_62")),
        ],
        [
            "Is this clearly unstable angina, or would it need a normal troponin first, like Daniel?",
            "Pain with effort that eases with rest, plus one episode at rest: we answered yes to both.",
        ],
    ),
    Case(
        "Noah Lindqvist",
        29,
        "M",
        "Pericarditis",
        "Possible NSTEMI / STEMI",
        [
            ("What brings you in?", "A sharp pain in my chest since yesterday morning.", yes("E_53")),
            ("Where is it?", "Behind the breastbone and a bit to the left.", choose("E_55", *MIDDLE, "V_56")),
            ("What does it feel like?", "Sharp, like a knife.", choose("E_54", "V_192", "V_179")),
            ("Does it go anywhere?", "The top of my left shoulder, by my neck.", choose("E_57", "V_176")),
            ("Worse when you breathe in?", "Yes, a deep breath really gets me.", yes("E_220")),
            (
                "Does position matter?",
                "Lying flat is awful. Sitting up and leaning forward helps.",
                yes("E_217", "E_33"),
            ),
            ("Worse when you're active, better with rest?", "No, it's there either way.", no("E_218")),
            (
                "Sweating, nausea, short of breath?",
                "No, I'm breathing okay. None of that.",
                no("E_50", "E_148", "E_66"),
            ),
            (
                "Fever or a recent illness?",
                "I had a cold ten days ago. Last night I was 100.6.",
                yes("E_91", "E_0", "E_116"),
            ),
            ("Any cough?", "Not anymore.", no("E_201")),
            (
                "Any medical conditions? Had this before?",
                "I'm healthy. Nothing like this before.",
                no("E_3", "E_104", "E_69", "E_105"),
            ),
            ("Do you smoke? Any drugs?", "No and no.", no("E_79", "E_62")),
        ],
        ["Is 'top of the shoulder, by the neck' best matched to the trapezius muscle?"],
    ),
    Case(
        "Renee Castillo",
        44,
        "F",
        "Pulmonary embolism",
        "Pneumonia, Panic attack",
        [
            ("What brings you in?", "I suddenly couldn't catch my breath this morning.", yes("E_66")),
            (
                "Any pain?",
                "A sharp pain on the right side of my chest. It doesn't spread.",
                yes("E_53") | choose("E_55", "V_55") | choose("E_54", "V_192") | no("E_57"),
            ),
            ("Worse when you breathe in?", "Yes, every deep breath.", yes("E_220")),
            (
                "Any cough, mucus, blood or fever?",
                "A small dry cough. No blood and no fever.",
                yes("E_201") | no("E_77", "E_45", "E_91"),
            ),
            ("Is your heart racing?", "Yes, it's pounding.", yes("E_155")),
            (
                "Any surgery lately? Were you up and about?",
                "Knee surgery two weeks ago. I was stuck in bed for most of the first week.",
                yes("E_196", "E_110"),
            ),
            ("Any swelling?", "My right calf is puffy.", yes("E_151") | choose("E_152", "V_119")),
            ("Ever had a clot, or cancer?", "No, never.", no("E_109", "E_34")),
            ("Any medicines?", "Just the birth control pill.", yes("E_100")),
            ("Asthma? Do you smoke?", "No, neither.", no("E_124", "E_79")),
        ],
        ["Does the birth control pill count as 'currently take hormones'? We said yes."],
    ),
    Case(
        "Omar Haddad",
        49,
        "M",
        "GERD",
        "Stable angina, Pericarditis",
        [
            (
                "What brings you in?",
                "A burning in my chest that climbs up to my throat. It leaves a sour taste.",
                yes("E_53", "E_173"),
            ),
            (
                "Where is it?",
                "Low down behind the breastbone, and the top of my stomach.",
                choose("E_55", "V_29", "V_197"),
            ),
            ("What does it feel like?", "It burns.", choose("E_54", "V_181")),
            (
                "What sets it off?",
                "Big dinners. And lying down after. If I prop myself up it settles.",
                yes("E_215", "E_217"),
            ),
            ("Worse when you're active, better with rest?", "No, I can climb stairs fine.", no("E_218")),
            ("Sweating or short of breath?", "No.", no("E_50", "E_66")),
            ("Any cough?", "A dry cough some nights.", yes("E_201")),
            (
                "Trouble swallowing, weight loss, black stools?",
                "No, nothing like that. I've put weight on, if anything.",
                no("E_65", "E_162", "E_140") | yes("E_96"),
            ),
            (
                "Any medical conditions?",
                "My doctor says I'm well overweight. No diabetes, no blood pressure, no heart trouble.",
                yes("E_70") | no("E_69", "E_104", "E_105"),
            ),
            ("Do you smoke or drink?", "I don't smoke. A beer or two at the weekend.", no("E_79", "E_78")),
        ],
        ["Would you want an ECG at his age before calling this reflux?"],
    ),
    Case(
        "Grace Whitlock",
        71,
        "F",
        "Pneumonia",
        "Pulmonary embolism, Acute COPD exacerbation / infection",
        [
            (
                "What brings you in?",
                "Four days of coughing, and it's bringing up yellow-green stuff. No blood.",
                yes("E_201", "E_77") | no("E_45"),
            ),
            ("Any fever?", "Yes, 102 last night. I was shaking with chills.", yes("E_91", "E_94")),
            ("Short of breath?", "Yes, since yesterday.", yes("E_66")),
            (
                "Any pain?",
                "A sharp pain low on my right side when I breathe in or cough.",
                yes("E_53", "E_220") | choose("E_55", "V_55") | choose("E_54", "V_192"),
            ),
            (
                "How are you managing at home?",
                "I'm wiped out. I can't do my usual things, and I don't feel like eating.",
                yes("E_88", "E_32"),
            ),
            ("Any wheezing or a runny nose?", "No.", no("E_214", "E_181")),
            ("Leg swelling? Surgery lately?", "No and no.", no("E_151", "E_196")),
            (
                "Asthma or COPD? Do you smoke?",
                "No lung problems. I never smoked.",
                no("E_124", "E_123", "E_79", "E_191"),
            ),
        ],
        ["DDXPlus has several overlapping questions on tiredness and appetite. We used one of each."],
    ),
    Case(
        "Maya Feldman",
        23,
        "F",
        "Bronchospasm / acute asthma exacerbation",
        "Acute COPD exacerbation / infection, Panic attack",
        [
            (
                "What brings you in?",
                "I can't get my breath, and I can hear myself whistling when I breathe out.",
                yes("E_66", "E_214"),
            ),
            ("Any pain?", "No, my chest is tight, but it doesn't hurt.", no("E_53")),
            ("When is it worst?", "At night. I've been up since three.", yes("E_219")),
            ("Any cough, mucus or fever?", "A dry cough. No fever.", yes("E_201") | no("E_77", "E_91")),
            (
                "Asthma? Other attacks this year?",
                "Yes, since I was little. This is my third one this year. I've never had to stay in hospital for it.",
                yes("E_124", "E_46") | no("E_101"),
            ),
            ("Any allergies?", "Bad hay fever. So does my mom.", yes("E_226", "E_86")),
            ("Been ill lately?", "I caught a cold last weekend.", yes("E_116")),
            ("Do you smoke?", "No.", no("E_79")),
            ("Any tingling? Do you feel anxious?", "No tingling. I'm fed up more than anxious.", no("E_157", "E_16")),
        ],
        ["Chest tightness without pain: we answered no to pain. Is that how a clinician would record it?"],
    ),
    Case(
        "Walter Dunn",
        69,
        "M",
        "Acute COPD exacerbation / infection",
        "Pneumonia, Bronchospasm / acute asthma exacerbation",
        [
            (
                "What brings you in?",
                "My breathing's got a lot worse in three days. Crossing the room wears me out.",
                yes("E_66", "E_64"),
            ),
            (
                "Any cough or mucus?",
                "I always cough, but there's twice as much coming up, and it's gone green. No blood.",
                yes("E_201", "E_77") | no("E_45"),
            ),
            ("Any wheezing?", "Yes, when I breathe out.", yes("E_214")),
            ("Fever or chills?", "No.", no("E_91", "E_94")),
            ("Any pain?", "No.", no("E_53")),
            (
                "Any lung problems?",
                "COPD, for years. I had a flare-up last winter. I use a puffer.",
                yes("E_123", "E_72", "E_124"),
            ),
            ("Heart failure? Swollen legs?", "No, neither.", no("E_106", "E_151")),
            ("Worse lying down?", "No, it's the same.", no("E_217")),
            ("Do you smoke?", "A pack a day since I was twenty.", yes("E_79")),
        ],
        ["DDXPlus asks 'asthma, or ever used a bronchodilator' as one question. He uses an inhaler, so we said yes."],
    ),
    Case(
        "Chloe Ramirez",
        31,
        "F",
        "Panic attack",
        "Pulmonary embolism, Bronchospasm / acute asthma exacerbation",
        [
            (
                "What happened?",
                "I was in a packed store and my heart started racing. I really thought I was dying.",
                yes("E_155", "E_111", "E_16"),
            ),
            ("Short of breath?", "Yes, I couldn't get enough air.", yes("E_66")),
            (
                "Any pain?",
                "My chest cramped up, high in the middle. It didn't spread.",
                yes("E_53") | choose("E_55", "V_101") | choose("E_54", "V_182") | no("E_57"),
            ),
            ("Worse when you breathe in?", "No.", no("E_220")),
            (
                "Sweating, dizzy, tingling?",
                "All of it. My hands and feet went tingly, and around my mouth.",
                yes("E_50", "E_82", "E_157"),
            ),
            ("Did things feel unreal?", "Yes, like I was watching myself from outside.", yes("E_171")),
            ("Cough or fever?", "No.", no("E_201", "E_91")),
            ("Leg swelling? Surgery? Hormones or the pill?", "No, none of those.", no("E_151", "E_196", "E_100")),
            ("Asthma? Any stimulant drugs?", "No.", no("E_124", "E_62")),
        ],
        ["What would you rule out before calling a first episode like this a panic attack?"],
    ),
]


def review_page(cases: list[Case] = CASES, title: str = "Our 10 test cases", source: str = "our_cases.py") -> str:
    lines = [
        f"# {title}, for a medical reviewer",
        "",
        "**Not medically reviewed yet.** Made-up patients, written by Claude for the team. For testing a student",
        "project's model, never for real patients and never for training the model.",
        f"`python {source}` makes this page; change `{source}`, not this.",
        "",
        "For each patient, please check: **does the diagnosis fit the answers best, and is anything unrealistic?**",
    ]
    for number, c in enumerate(cases, 1):
        sex = {"F": "woman", "M": "man"}[c.sex]
        lines += ["", f"## {number}. {c.name}, {c.age}-year-old {sex}", ""]
        lines += [f"**Our diagnosis:** {c.diagnosis}. **Easy to mix up with:** {c.mixed_up_with}.", ""]
        lines += [f"- *{asked}* {said}" for asked, said, _ in c.answers]
        lines += ["", "**Please check:**", ""]
        lines += [f"- [ ] {question}" for question in c.check]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    REVIEW_PAGE.write_text(review_page(), encoding="utf-8")
    print(f"Wrote {REVIEW_PAGE.name}")
