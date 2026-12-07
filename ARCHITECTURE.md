# Architecture

This file describes the current build. Replace unknowns after discovery. Do not document a planned service as if it is running.

## Current system

- Application: Not implemented
- Hosting: Not selected
- Data store: Not selected
- Authentication: Not selected
- External integrations: None verified
- Scheduled work: None verified

## Components and data flow

Describe each running component, what it owns and how data moves between components. Add a small Mermaid diagram only when it makes the actual design easier to understand.

| Component | Purpose | Data owned | Trust boundary | Evidence |
| --- | --- | --- | --- | --- |
| [Component] | [Purpose] | [Data] | [Boundary] | [Link] |

## Identity and access

Record authentication, roles, authorisation rules, row-level access and file access. Link tests that prove both allowed and denied access.

## Integrations

Record provider, owner, direction, consent, credentials location, rate limits, retries, idempotency and failure behaviour. Never place secret values here.

## Operations and recovery

Record deployment, migrations, backups, restore steps, monitoring and rollback. Mark unverified steps clearly.
