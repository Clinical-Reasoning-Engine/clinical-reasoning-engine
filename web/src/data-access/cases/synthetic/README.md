# Synthetic Diagnose-mode cases

These patients are **made up** by the team for teaching. They are not from any real record.

- **Allowed:** Prof. Mandrosov approved synthetic patients (per Gor, Dec 2, 2026).
- **Where the ideas came from:** the choice of conditions and stations follows what a preclinical med student is studying: his DERS (digestive, endocrine, reproductive) block, and his OSCE study notes (which complaints are commonly practiced, and which conditions belong on each differential list). Those materials are his school's and stay private. Every word in these files is original. **No practice-question, exam or study-guide text, tables or images are copied**, and those files are **never committed** to this public repo.
- **Medical review:** none yet. The target user (a med student) will play through them in mid-December. Until then, treat details as unchecked.
- **Labeling:** every case has `origin: "synthetic"` and every item has `source: "synthetic"`, so the app says so on the Patient page and the Results page.
- **Shape:** each file exports one `DiagnoseCase` (see `src/domain/diagnose/case-types.ts`). Shared question keywords live in `terms.ts`.

## Adding a case
1. Copy one of the files here and rename it after the **complaint**, never the diagnosis (the id shows up in the URL).
2. Fill in history items (key items count toward the score and need a `why`), tests (use `rows` for lab values), diagnoses with synonyms, the answer key and at least one chart gap.
3. Register it in `src/domain/diagnose/steps.ts` (`DIAGNOSE_CASE_IDS`) and `src/data-access/cases/index.ts`.
4. Add a few sample questions to `src/data-access/cases/all-cases.test.ts` and run `npm test`. The user tests (`npm run test:e2e`) play the new case automatically.

Educational simulation, not medical advice.
