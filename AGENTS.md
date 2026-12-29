# Agent operating rules

- Start with PROJECT_STATE.md, then BACKLOG.md or RUNBOOK.md only as needed. Read linked detailed docs and source only for the assigned task. Do not reconstruct chat history.
- Confirm repository, working branch and HEAD; preserve unrelated changes. Treat dated release evidence as historical and verify only facts needed for the task.
- Use existing scripts and focused deterministic tests first. Avoid subagents, broad audits, repeated checks, expensive reasoning and redundant builds unless justified.
- Never trade correctness, security, privacy or saved data for usage. No secrets, private data or credentials in commits/logs. Do not reset user progress.
- No paid service, build dispatch, deployment, public submission, external message or automation change without explicit owner approval. Check included capacity and zero-overage guard before authorized cloud work.
- Stop at requested milestone. Update PROJECT_STATE.md with exact revision, evidence, blockers and next action; update BACKLOG.md only for real changes. Keep these files short. Report what was not verified.

## Project boundary
Public repository: do not add private operational details or credentials. Each game is independent; main is publication-sensitive.
