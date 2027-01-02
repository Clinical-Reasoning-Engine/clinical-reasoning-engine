# Security and costs

What an attacker could try, what stops it, and what could cost us money. Checked December 31, 2026.

## Can someone run up a bill?

Not while every service stays on its free plan. Too much traffic means the site or the AI patient stops for a while, not a bill.
Vercel's plan was checked on December 31; look at the Groq and Firebase plans in their own consoles now and then.

| Service | Plan | When we go over the limit |
| --- | --- | --- |
| Vercel (hosting) | Hobby | the site is paused |
| Groq (AI patient) | Free | Groq answers 429 and the keyword patient takes over |
| Firebase (sign-in, saved results) | Spark | sign-in or saving stops until the limit resets |

**When you upgrade any of these or add a card, set a hard limit right away.** A budget alert only sends an email. Groq has
spend limits (only after you upgrade), Vercel Pro has Spend Management (turn on pausing), and Firebase has spend caps for some services.

**If something looks wrong:** delete the Groq key in the Groq console. The keyword patient takes over and nothing else breaks.

## Attacks

| Attack | What stops it |
| --- | --- |
| Typing a script into a name or text box | React shows it as text (`e2e/security.spec.ts`) |
| Changing an id in the address | Cases are public, and Firestore rules only give a student their own attempts |
| Opening /admin, or signing up as an admin | There are no admin pages or roles |
| Taking the Groq key from the browser | It stays on the server. The Firebase key in the browser is public by design; the rules do the protecting |
| Telling the AI to ignore its instructions | The AI only picks which written answer to show, so there's nothing to leak or change (`domain/diagnose/ai-patient.ts`) |
| Calling the AI thousands of times | Sign-in check plus 8 questions a minute and 40 a day per student, then Groq's own limit |
| Finding secrets in Git history | None on any branch or pull request (searched December 31) |
| Reading the database from the browser console | Firestore rules (`web/firestore.rules`) |
| Guessing a login code | We have none: Google handles sign-in |
| Changing prices, fake payments, refunds, uploads | We have no payments and no uploads |
| Putting our site in a hidden frame | Security headers in `web/next.config.ts` |

## Known limits

- The code is public, so a student can read the answer keys on GitHub.
- A student can change their own saved score. It only affects what they see.
- Grading has no limit per person. It is fast and free, but a flood of requests could use up Vercel's free allowance and pause the site.
- A signed-in student could fill their own folder in Firestore until the day's free limit runs out, which stops saving for everyone.

## When adding a feature

Ask: what if someone calls this without the page, 10,000 times, with someone else's id, or with nonsense? Check on the
server, never only in the browser. Payments, uploads or admin roles each need their own review first.
