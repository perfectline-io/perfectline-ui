# Build plan: perfectline-ui v0.1

Coordinator: the Claude session `UI` (started 2026-12-18). This file is the contract between it and the helper sessions.

## Settled decisions

- Everything in `AGENTS.md` ("Decisions", "Clean room", "How the CSS is built") holds. Ethan settled it on 2026-12-18.
- Design decisions belong to the coordinator (Claude): tokens, component looks, block designs, motion, naming of public classes. Local (Qwen4) sessions do coding tasks that are fully specified, and never change a look.
- `package.json`, `scripts/build.ts`, `AGENTS.md`, `src/tokens/`, `src/base/`, `src/components/`, `src/motion/`, `src/charts/`, `src/tailwind/`, `site/`, `blocks/` and `skills/` belong to the coordinator.
- Default for anything a task spec doesn't cover: the simplest choice that passes the tests; list it under "Defaults I applied".

## Sessions

| Session | Kind | Scope and files | Done when |
|---|---|---|---|
| `UI` | Claude (coordinator) | tokens, base, components, motion, charts, adapter, site, skill, review of everything | all checks green, site complete |
| `ui-local` | OpenCode on Qwen4 | the tasks in `docs/handoff/local-tasks.md`, only the files each task names | every box in `~/handoffs/ui-local.md` ticked |
| block subagents | Claude subagents of `UI` | one folder each: `blocks/marketing`, `blocks/app`, `blocks/docs` + `blocks/courses`, `blocks/shop` | their blocks pass the checks and the coordinator's review |

## Rules

- A problem outside your files is not a question for Ethan. Apply the default in Settled decisions if there is one; otherwise leave it and list it under "Outside my files" in your report. The coordinator handles it.
- Stage only your own paths: `git add -- <paths>`. Never `git add -A`, `git commit -a`, `git stash`, `git reset` or `git checkout` of files you didn't write.
- One task, one commit, with a conventional message (`test: …`, `feat(cli): …`). No AI co-author lines.
- Run `bun run test` before each commit; it must pass. Don't push.

## Report format

Append to `docs/handoff/reports/<session>.md`, headed with the date and time: Done (commits); Defaults I applied; Outside my files; Needs Ethan (normally empty).

## Status

- `ui-local`: started 2026-12-18, tasks T1–T6 open.
- block subagents: not started (wait for components).
