# Jesicat project template

A clean starting point for a new Jesicat product, service or internal tool. This repository is a template, not a running application.

## Current state

The template provides a project manifest, documentation, validation and a Hyper onboarding guide. It does not create a product, deploy an app or register a Hyper record automatically.

## Start here

1. Create a repository from this template.
2. Follow [new project setup](docs/NEW_PROJECT_SETUP.md).
3. Replace the placeholders in [PROJECT.md](PROJECT.md) and project.yaml.
4. Match the repository to one Hyper record before feature work.
5. Complete discovery before choosing an application framework or infrastructure.
6. Run the checks below and record evidence in GitHub and Hyper.

## Canonical project documents

| File | Purpose |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Product identity, scope, users and verified state |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Current system, data flow and access boundaries |
| [ROADMAP.md](ROADMAP.md) | Six lifecycle phases, evidence and release path |
| [AGENTS.md](AGENTS.md) | Permanent instructions for people and AI tools |
| [CHANGELOG.md](CHANGELOG.md) | Meaningful changes and approved releases |

Use the registers in docs for tasks, features, integrations, pages, assets, decisions, approvals and key considerations. Each topic has one canonical home.

## Checks

Requires Node.js 22 or newer. No dependency installation is needed.

```sh
node scripts/validate-project.mjs
node --test
```

## Version path

Do not assign a product version to the template. A new product reaches v0.1.0 only after its approved Jesicat OS foundation and beta acceptance gates pass. Use v1.0.0 only after the initial release criteria, reviews and feedback are complete. Record the decision in Hyper and the release in CHANGELOG.md.

## Related standards

- [Six-phase lifecycle](https://github.com/Jesi-Jemison/jesicat-standards/blob/main/standards/PROJECT_LIFECYCLE.md)
- [Work checkpoint](https://github.com/Jesi-Jemison/jesicat-standards/blob/main/templates/WORK_CHECKPOINT.md)
- [Project standards](https://github.com/Jesi-Jemison/jesicat-standards)
