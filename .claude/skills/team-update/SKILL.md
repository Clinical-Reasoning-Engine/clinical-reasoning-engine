---
name: team-update
description: Writes a short update on what this session did, decided and is thinking about, and posts it to #ai-context in Slack once the person says yes. Teammates and their Claude sessions read it to catch up.
disable-model-invocation: true
argument-hint: "[anything you want to add]"
---

Write an update for #ai-context. The person wants to add: $ARGUMENTS

1. Read the last week of #ai-context (10 messages at most), so you don't repeat what's there.
2. Collect what changed from this conversation, `git log --since="1 day ago" --all --oneline`, and any files in `docs/work/`. Use only what you can point to.
3. Write it in this shape, under 15 lines. Leave out empty parts.
   - **Update: <name>, <day and date>** _(written by Claude, posted by <name>)_
   - **Done:** with ticket and pull request numbers
   - **Decided:** and why, in a few words
   - **Thinking about:** ideas that aren't agreed yet, labeled that way
   - **Working on next:** the files or tickets, so nobody doubles up
   - **Needs you:** who, what, by when
4. Show it to the person and wait for a yes. Then post it once.

Never include keys, passwords, student data, private messages, or complaints about a teammate. Without Slack in this session, give the person the text to paste.
