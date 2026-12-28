---
name: work-ticket
description: Takes one Jira ticket through brief, plan, build and review with the four project agents, stopping for a person's approval before any code is written.
disable-model-invocation: true
argument-hint: "SCRUM-36 [learn]"
---

Take this through the pipeline: $ARGUMENTS

If that is empty, ask which ticket. The first word is the ticket. The word "learn" turns on learn mode. For an idea without a ticket, use a short kebab-case name in place of the ticket number.

You coordinate and the agents do the work. They can't see this conversation or each other, so give each one the ticket, the paths it needs, and anything the person has decided. The files in `docs/work/<ticket>/` are the shared memory. Don't paste their contents into this conversation.

1. **Set up.** If Slack is connected, check the last week of #ai-context, and check open pull requests, for anyone already on this ticket or the same files. If so, tell the person before going on. Look in `docs/work/<ticket>/`. If some files are already there, say where it stopped and offer to continue from that step. Otherwise start a branch from an up-to-date `main`, named `feat/<ticket>-<short-name>`. If there are uncommitted changes, stop and ask.
2. **Brief.** Run the `project-manager` agent, writing `1-brief.md`. If it has questions, ask the person now and have the answers added to the brief.
3. **Plan.** Run the `technical-architect` agent on the brief, writing `2-plan.md`.
4. **Stop for approval.** Give the person the goal, the approach, the files that will change and any open decisions, in under ten lines. Wait for a clear yes. Changes go back to the architect.
5. **Build.** Run the `code-coach` agent on the brief and plan, writing `3-notes.md`. Pass on learn mode. In learn mode, wait here until the person has written their part.
6. **Review.** Run a new `quality-reviewer` agent, writing `4-review.md`. If it finds must-fix items, send them to the `code-coach`, then review again with another new reviewer. After two rounds, stop and show the person what's left.
7. **Hand over.** Give the person the verdict, how to try the change, and the three "Check yourself" questions from the notes. Offer to commit and open a pull request (What / Why / How to check, plus an AI-use line). Only do it if they say yes. Never merge. Then suggest `/team-update`.

If you hit something only a person can do, such as an API key, an account, a purchase or a medical fact, stop, say exactly what's needed and where, and never ask for a secret in the chat.
