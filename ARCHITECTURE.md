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
| **Service** | `src/services/` | Use cases the pages call. Decides what a student may see (never the answer key or the test results before submitting). | domain, data, shared | ui, app, React, `firebase/*` |
| **Domain** (business) | `src/domain/` | Pure rules: `grade.ts`, `history.ts` (keyword patient), `ai-patient.ts` (AI patient prompt and reply rules), `attempt.ts`, vitals ranges, Manage-mode `sim.ts`, auth redirect rules | shared | data, services, ui, React, Next.js, Firebase |
| **Data** | `src/data-access/` | Case files (`data-access/cases/real-record/`, `data-access/cases/synthetic/`), the case registry, Firebase setup, Firestore attempts, Google sign-in | domain (types), shared | services, ui, app, React |

These rules are **enforced**: `npm run lint` fails on a wrong-way import, with a message naming the rule. Test files are exempt (a domain test may grade a real case as a fixture).

For attacks, limits and what could cost money, see [docs/security.md](docs/security.md).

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
| `ml-checks` | model training (not in the app) | `ml/` |

**At runtime**, errors from the service and data layers are `LayerError`s (`src/shared/layer-error.ts`). They log one line that starts with the layer where the problem began and lists the steps it passed through:

```
Couldn't save the attempt: [data] attempt-store.save ← attempts.saveGraded: Timed out talking to Firestore.
```

Read it left to right: it started in the **data** layer (`attempt-store.save`), on the way to the service `attempts.saveGraded`.

### When the AI patient isn't answering

If Groq fails, the keyword patient answers and the student sees no error, so a sudden "Sorry, I didn't understand" can be a Groq problem. The reason is in the logs: in Vercel, open the project's **Logs** and search for `AI patient unavailable`. The word in brackets says what went wrong:

| Reason | What happened | Fix |
| --- | --- | --- |
| `no-key` | `GROQ_API_KEY` isn't set in this deployment (logged once per server instance) | add it in Vercel, then redeploy |
| `bad-key` | Groq refused the key (401 or 403) | copy the key again with Groq's copy button, or make a new one; then redeploy |
| `rate-limited` | over the free tier's limit (429) | wait, or move to a paid tier |
| `timeout` | no answer within 5 seconds | usually passes; check Groq's status page if it doesn't |
| `network` | Groq couldn't be reached | same as `timeout` |
| `provider-down` | Groq's own error (5xx) | same as `timeout` |
| `bad-request` | Groq didn't accept the request (another 4xx) | check `GROQ_MODEL`, then the request in `src/data-access/llm.ts` |
| `bad-answer` | Groq answered with something the app can't use | check the prompt and schema in `src/domain/diagnose/ai-patient.ts` |

`src/data-access/llm.test.ts` fakes each of these, so CI never calls Groq or needs a key. That also means CI can't tell you whether the real key works: only the logs can.

## Adding things

- **A new case:** add a file under `src/data-access/cases/synthetic/` (see its README), register it in `src/domain/diagnose/steps.ts` and `src/data-access/cases/index.ts`, add sample questions to `src/data-access/cases/all-cases.test.ts`. The user tests pick it up automatically.
- **A new rule** (e.g. a grading change): `src/domain/`, with a test next to it.
- **A new screen action** (e.g. "export my attempts"): a function in `src/services/` that the page calls; the page never talks to `src/data-access/` itself.
- **Another use of the LLM** (e.g. grading): call `callLLM()` in `src/data-access/llm.ts` from a service; the prompt and the rules for reading its answer go in `src/domain/`. `services/patient.ts` is the example to follow, including its fallback for when the LLM is unavailable.
