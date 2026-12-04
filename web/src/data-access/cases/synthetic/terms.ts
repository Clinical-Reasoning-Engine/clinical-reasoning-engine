// Keyword lists shared by the synthetic cases, so common questions ("when did
// it start?", "any allergies?") are understood the same way in every case.
// Each case adds its own words on top (see history items with [...T.x, ...]).
//
// How matching works (lib/diagnose/history.ts): a term matches whole words, a
// trailing * matches the start of a word, and the item whose terms match the
// most words wins. Ties go to the item listed first, which is why every case
// lists its HPI items before the general "pain" item.

export const T = {
  greeting: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening", "how are you", "nice to meet", "my name is"],
  onset: [
    "start*",
    "began",
    "begin",
    "onset",
    "first notice*",
    "how long has",
    "how long have",
    "how long ago",
    "when did this",
    "when did it",
    "when did you",
    "since when",
  ],
  location: ["where", "locat*", "point to", "which side", "radiat*", "spread*", "move*", "moved", "travel to", "go anywhere"],
  provoking: ["better", "worse", "helps", "anything help", "relieve*", "trigger*", "makes it", "make it", "aggravat*"],
  quality: ["what does it feel", "feel like", "describe", "sharp", "dull", "cramp*", "burning", "stabbing", "ache", "aching", "kind of pain", "type of pain"],
  severity: ["how bad", "severe", "severity", "scale", "out of 10", "out of ten", "rate it", "rate the", "worst pain"],
  timing: ["constant", "comes and goes", "all the time", "on and off", "timing", "getting worse", "getting better", "progress*", "changed", "worsen*"],
  pain: ["pain*", "hurt*", "sore"],
  fever: ["fever*", "chill*", "sweat*", "temperature", "shaking", "felt hot", "febrile", "rigor*"],
  nausea: ["nausea", "nauseous", "vomit*", "throw* up", "threw up", "sick to your stomach", "queasy"],
  bowel: ["diarrhea", "stool*", "bowel*", "poop*", "constipat*", "bowel movement*", "loose", "watery", "blood in"],
  appetite: ["appetite", "eat", "eating", "hungry", "hunger", "food", "meal*"],
  urinary: ["urin*", "pee*", "bladder", "burning when", "bathroom"],
  weight: ["weight", "weigh", "pounds", "lbs", "lost weight", "gained", "gain*", "clothes fit"],
  pmh: [
    "medical history",
    "medical problems",
    "medical conditions",
    "condition*",
    "diagnos*",
    "health problems",
    "past history",
    "illness*",
    "hospitali*",
    "chronic",
  ],
  surgeries: ["surger*", "operation*", "operated", "procedure*", "appendix", "appendectomy", "gallbladder", "removed"],
  meds: ["medication*", "medicine*", "meds", "pill", "pills", "prescri*", "take any", "taking any", "supplement*", "over the counter", "vitamin*"],
  allergies: ["allerg*", "reaction to"],
  vaccines: ["vaccin*", "flu shot", "immuniz*", "shots"],
  family: ["family", "family history", "family history of", "your family", "in your family", "anyone in your family", "mother", "father", "mom", "dad", "parent*", "sibling*", "brother*", "sister*", "runs in", "hereditary", "genetic", "relative*"],
  smoking: ["smok*", "cigar*", "tobacco", "vape", "vaping", "nicotine"],
  alcohol: ["alcohol", "drink", "drinks", "drinking", "beer", "wine", "liquor", "booze"],
  drugs: ["recreational", "illicit", "street drugs", "cocaine", "marijuana", "weed", "cannabis", "drug use", "use drugs", "any drugs"],
  living: ["live", "lives", "living", "where do you live", "who do you live", "home", "alone", "work", "job", "occupation", "school", "student"],
  sickContacts: ["sick contact*", "anyone sick", "anyone else", "around anyone", "anyone around", "exposure*", "exposed", "travel*", "trip"],
  sexual: ["sexual*", "sexually active", "sex", "partner*", "condom*", "protection", "std*", "sti*"],
  menstrual: ["period*", "menstru*", "lmp", "last period", "pregnan*", "bleeding between", "cycle"],
  breathing: ["breath*", "short of breath", "winded", "dyspnea", "air", "breathing"],
  chest: ["chest pain", "chest", "palpitation*", "racing", "heart"],
  neuro: ["headache*", "dizz*", "lightheaded", "light headed", "faint*", "pass out", "passed out", "confus*", "vision", "blurr*"],
  skin: ["rash*", "skin", "itch*", "yellow", "jaundice"],
} as const;

/** Plain array copy, so a case can spread several lists together. */
export function terms(...lists: readonly (readonly string[])[]): string[] {
  return lists.flatMap((l) => [...l]);
}
