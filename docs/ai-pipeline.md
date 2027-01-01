# The AI pipeline

Four Claude agents take one ticket from idea to a reviewed change. A person approves the plan, supplies anything secret, and merges.

```
/work-ticket SCRUM-36
      │
 project-manager ──► 1-brief.md ──► technical-architect ──► 2-plan.md
                                                               │
                                                     YOU approve the plan
                                                               │
                    4-review.md ◄── quality-reviewer ◄── 3-notes.md ◄── code-coach
                         │
          YOU try it, answer 3 questions, open the PR, merge
```

| Agent | Job | Can use | Can't use |
| --- | --- | --- | --- |
| `project-manager` | what and why | Jira, reading the repo | shell, web |
| `technical-architect` | how | web, Context7 (library docs), reading the repo | shell, Jira |
| `code-coach` | builds it and explains it | editing, shell | web tools, Jira |
| `quality-reviewer` | tries to prove it wrong | shell, reading the repo | editing tools, web tools, Jira |

All four can write files, because each one writes its own report. The agent files tell the architect, project manager and reviewer to write nothing else, but nothing technical stops them, so look at the diff.

## Set up (once per person)

1. Install Claude Code, then `git pull` and run `claude` in the repo folder.
2. It asks whether to trust the folder and use the two MCP servers in `.mcp.json`. Both are optional; say yes to use Jira and Context7.
3. Type `/mcp`, pick `atlassian` and sign in. Context7 works without an account, with lower limits.
4. Type `/agents` to check that the four agents are listed.

## Use it

- `/work-ticket SCRUM-36` runs the whole thing and stops for you after the plan.
- `/work-ticket SCRUM-36 learn` leaves one small piece of code for you to write.
- Stopped halfway? Run the same command again. It continues from the files already there.
- You can also use one agent: "Use the quality-reviewer agent on my current changes."

Use it for work that needs a plan. For a typo or a one-line fix, just ask Claude: four agents cost more of your usage limit than one.

To save usage, only the architect runs on Opus; the rest run on Sonnet. Change the `model:` line in an agent's file to try something else.

## Learning machine learning

`/train-model` is separate from tickets. You guess the result, the `ml-trainer` agent trains the model in `ml/` and writes a
lesson, then Claude explains it, quizzes you and leaves you a small exercise. `/train-model quiz` repeats the last lesson's
questions. Set up the dataset first: see `ml/README.md`.

## Keeping each other's Claude up to date

We work at different times, so #ai-context in Slack is the shared notebook.

- **Reading:** CLAUDE.md tells Claude to check the last week of #ai-context before a task, and to speak up if someone is already on it.
- **Writing:** type `/team-update` when you finish or change your mind about something. Claude drafts what you did, decided and are thinking about, shows you, and posts it when you say yes.

Each person connects Slack to their own Claude once: on claude.ai, Settings → Connectors → Slack. #ai-context says what's happening now. Gor's project status doc in Claude holds the full history and decisions.

## Why it's built this way

- **Agents aren't always running.** Each one starts, does one job, writes a file and ends.
- **Each has its own context.** An agent starts without your chat history. It gets its own instructions, CLAUDE.md, and what it was told for this job. Only its short reply comes back, so the main chat stays small.
- **Files are the memory.** Clearing the context loses nothing that matters, because the brief, plan, notes and review are on disk and in git. Between tickets, type `/clear`. In a long session, `/compact` trims the conversation to a summary.
- **Agents get only the tools they need.** That keeps them on task and limits the damage from a mistake.
- **The reviewer starts fresh.** It hasn't seen the reasoning that produced the code, so it's more likely to notice what's wrong.

## What stays with people

API keys and accounts, approving the plan, medical facts, trying the change, and merging. `.claude/settings.json` blocks `gh pr merge` and reading `.env` files with Claude's file tools, and asks before commits and pushes. These are guardrails, not a security wall: a script Claude runs could still read a file.

## Changing it

The agents are plain text in `.claude/agents/`, and the steps are in `.claude/skills/work-ticket/SKILL.md`. If an agent keeps making the same mistake, add one line to its file and open a pull request.
