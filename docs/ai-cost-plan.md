# What the AI patient costs, and how we'd pay for it

**Draft** for the AI extra credit (SCRUM-54). Written by Claude for the team on January 1, 2027.

## The short version

- **About $0.0003 per question,** or 3 cents for 100 questions.
- **Today it's $0.** We're on Groq's free tier. It can't send a bill, but it's small: about 5 or 6 new questions a minute for everyone
  together.
- **A class of 30 doing 5 cases each: about $1.** A $10 cap covers about 36,000 questions.
- **The limit that matters is speed, not money.**

## How we got the cost

Every question sends the patient's whole list of possible answers, so the AI can pick the one that fits.

| Per question, Daniel's case | Tokens | How we know |
| --- | --- | --- |
| Instructions and his answers | 1,003 | Counted from our real prompt |
| The list of allowed answers | 133 | Counted |
| The question and the two before it | 45 | Counted, with an example |
| Message wrapping | about 70 | Estimate |
| The reply, with the AI's short reasoning | about 150 | **Estimate.** The reply itself is about 16; we can't see the reasoning without a live test |

A **token** is a piece of a word, and it's what AI companies charge for. Groq's price for `gpt-oss-120b` is **$0.15 per million tokens in
and $0.60 per million out** ([October 2026](https://www.morphllm.com/groq-pricing)).

1,250 in × $0.15 ÷ 1,000,000 + 150 out × $0.60 ÷ 1,000,000 = **about $0.00028**. If the reply is 50 to 400 tokens, that's $0.0002 to
$0.0004.

Richie's test in December found about $0.004 per case, with 10 questions plus AI grading (SCRUM-41). The two fit together. Our grading
uses rules, so today it costs nothing.

## What it adds up to

| | Questions | Cost if we paid |
| --- | --- | --- |
| One case, 20 questions | 20 | $0.006 |
| Demo day, 50 visitors × 15 questions | 750 | $0.21 |
| A class of 30 × 5 cases × 25 questions | 3,750 | $1.04 |
| A class of 30 × all 14 cases × 25 questions | 10,500 | $2.92 |

Repeated questions can be cheaper: the server remembers answers, and a remembered one is free.

## The free tier's limits

| Limit | Published ([source](https://flexprice.io/pricing-index/groq)) | What it means for us |
| --- | --- | --- |
| Tokens a minute | 8,000 | about 5 new questions a minute, for **everyone together** |
| Tokens a day | 200,000 | about 140 questions a day |
| Requests a day | 1,000 | We measured **100** on December 27, so check |

**To check:** the real limits for our account are in the Groq console, under Limits. Our own test and the published number don't match.

Past the limit, nothing breaks: the keyword patient answers and the chat says so. But our per-student limit is 8 questions a minute, so
**one fast student can already use up the whole minute.**

## Demo day plan

- **One person demos at a time.** The free tier can handle one person asking at a normal pace.
- **Ask Daniel the demo questions shortly before.** Remembered answers are free and instant, as long as the server hasn't restarted.
- **If visitors try it themselves,** move to the paid tier that day with a cap.

## Funding plan

| Stage | Plan | Cost | Who pays |
| --- | --- | --- | --- |
| Now to the demo | Free tier | $0 | Nobody |
| Testing with students, or an open demo day | Paid tier with a **$10 a month cap** (Richie's suggestion) | At most $10 a month | **Team to decide.** For example, $2.50 each |
| A real class | Paid tier with a cap | About $1 to $3 per class | The department, or a small student project grant |

Set the cap **before** adding a card. Groq has spend limits; a warning email alone doesn't stop anything (`docs/security.md`). We haven't
looked into grants.

## Before we hand this in

- [ ] Run `npm run check:patient` once, then read the real token counts in the Groq console and replace the 150 estimate.
- [ ] Check our account's real limits in the Groq console.
- [ ] Decide as a team who pays if we move to the paid tier.
- [ ] Ask the professor what to hand in, by when, and in what format (SCRUM-37).

**Sources:** our own prompt (`web/src/domain/diagnose/ai-patient.ts`), counted with OpenAI's `o200k_base` tokenizer on January 1, 2027.
Groq prices and limits come from third-party pages; confirm them at [groq.com/pricing](https://groq.com/pricing) before handing this in.
