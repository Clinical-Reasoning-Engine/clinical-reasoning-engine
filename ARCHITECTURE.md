# Architecture: layers

The web app (`web/src/`) is split into **layers**. (The data layer's folder is `data-access/`, not `data/`: the repo ignores every folder named `data/` so credentialed MIMIC files can never be committed by accident.) Each layer has one job and may only use the layers below it. When something breaks, the layer tells you where to look.

```
   ┌──────────────────────────────────────────────┐
   │  UI layer         app/  ui/                  │  pages, components, styling
   └──────────────────────┬───────────────────────┘
                          ▼
   ┌──────────────────────────────────────────────┐
   │  Service layer    services/                  │  use cases: "grade this attempt",
   │                                              │  "list cases", "save my score"
   └───────────┬──────────────────────┬───────────┘
               ▼                      ▼
   ┌───────────────────────┐  ┌───────────────────────┐
   │  Domain layer         │◀─│  Data layer           │
   │  domain/              │  │  data-access/         │
   │  business rules:      │  │  where data lives:    │
   │  grading, history     │  │  case files, Firebase │
   │  matching, vitals     │  │  (Auth, Firestore)    │
   └───────────────────────┘  └───────────────────────┘

   shared/  (layer-tagged errors) can be used by every layer and uses none.
```

| Layer | Folder | What lives there | May import | Must not import |
| --- | --- | --- | --- | --- |
| **UI** | `src/app/`, `src/ui/` | Next.js pages, React components, colors | services, domain (types and pure helpers), shared | data, `firebase/*` |
| **Service** | `src/services/` | Use cases the pages call. Decides what a student may see (never the answer key before submitting). | domain, data, shared | ui, app, React, `firebase/*` |
| **Domain** (business) | `src/domain/` | Pure rules: `grade.ts`, `history.ts` (keyword patient), `ai-patient.ts` (AI patient prompt and reply rules), `attempt.ts`, vitals ranges, Manage-mode `sim.ts`, auth redirect rules | shared | data, services, ui, React, Next.js, Firebase |
| **Data** | `src/data-access/` | Case files (`data-access/cases/real-record/`, `data-access/cases/synthetic/`), the case registry, Firebase setup, Firestore attempts, Google sign-in | domain (types), shared | services, ui, app, React |

These rules are **enforced**: `npm run lint` fails on a wrong-way import, with a message naming the rule. Test files are exempt (a domain test may grade a real case as a fixture).

## Where to look when something fails

**In CI**, every layer is its own check on the pull request, so the red check tells you the layer:

| Failing check | Layer | Start here |
| --- | --- | --- |
| `Layer boundaries` | any | an import goes the wrong way; the lint message says which rule |
| `Types` | any | a type changed and a caller wasn't updated |
| `Domain (business rules)` | domain | `src/domain/**/*.test.ts` |
| `Data (cases and storage)` | data | `src/data-access/**/*.test.ts`; often a case file (bad id link, lab flag that doesn't match its range, a sample question the patient no longer understands) |
| `Services (use cases)` | service | `src/services/**/*.test.ts` |
| `UI build` | UI | the Next.js build (`npm run build`) |
| `User tests (E2E)` | whole app | a robot browser playing cases (`web/e2e/`). The report artifact has screenshots and a trace of the failing step. |
| `Engine (Python)` | Manage-mode engine | `engine/` |

**At runtime**, errors from the service and data layers are `LayerError`s (`src/shared/layer-error.ts`). They log one line that starts with the layer where the problem began and lists the steps it passed through:

```
Couldn't save the attempt: [data] attempt-store.save ← attempts.saveGraded: Timed out talking to Firestore.
```

Read it left to right: it started in the **data** layer (`attempt-store.save`), on the way to the service `attempts.saveGraded`.

## Adding things

- **A new case:** add a file under `src/data-access/cases/synthetic/` (see its README), register it in `src/domain/diagnose/steps.ts` and `src/data-access/cases/index.ts`, add sample questions to `src/data-access/cases/all-cases.test.ts`. The user tests pick it up automatically.
- **A new rule** (e.g. a grading change): `src/domain/`, with a test next to it.
- **A new screen action** (e.g. "export my attempts"): a function in `src/services/` that the page calls; the page never talks to `src/data-access/` itself.
- **Another use of the LLM** (e.g. grading): call `callLLM()` in `src/data-access/llm.ts` from a service; the prompt and the rules for reading its answer go in `src/domain/`. `services/patient.ts` is the example to follow, including its fallback for when the LLM is unavailable.
