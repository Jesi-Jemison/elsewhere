# Working instructions

## Read first

1. Read the current Hyper project record and latest work checkpoint.
2. Read README.md, PROJECT.md, ARCHITECTURE.md, ROADMAP.md and docs/KEY_CONSIDERATIONS.md.
3. Read relevant source files and current GitHub main. Treat old notes as history unless current code confirms them.
4. Check open pull requests, deployments and active work before editing.

## Source of truth

- GitHub main holds current code and canonical technical documentation.
- Hyper holds identity, lifecycle, priorities, tasks, reviews, approvals, dependencies and work checkpoints.
- Supabase holds operational data and configuration.
- Vercel holds deployment evidence.
- Keep links and dates beside claims. Mark unknowns as unknown.

## Changes

- Use one temporary branch per cohesive work batch and one pull request back to main.
- Keep main as the only permanent branch. Do not force-push or rewrite Git history.
- Preserve useful work. Inspect patches before merging or deleting branches.
- Do not create a duplicate Hyper project. Match repository IDs, aliases and existing product records first.
- Do not expose secrets, personal data or private customer records.
- Do not claim a feature, integration, test or deployment is complete without evidence.
- Run the documented checks. Update canonical docs, CHANGELOG.md and the Hyper checkpoint with the same batch.
- Obtain owner approval for production releases, destructive changes and material scope changes.

## Language and layout

- Write in plain Australian English.
- Use short headings, short paragraphs and simple tables.
- Prefer direct words and active voice.
- Use Australian spelling, including organise, standardise, authorise and behaviour.
- Do not use em dashes.
- Keep one canonical source for each topic. Link supporting registers instead of repeating content.
- Give every task an owner, next action, acceptance criteria and evidence.

## Hyper onboarding

For every new repository, follow docs/NEW_PROJECT_SETUP.md. Create or link one Hyper record before feature implementation. Keep new projects in Discovery until evidence supports a later phase. Record blockers, reviews, releases and resume instructions in Hyper.

## Release

Use semantic version tags. The first beta is v0.1.0 only after its gates pass. Use v1.0.0 only after the approved initial release criteria pass. A deployment alone is not a release.
