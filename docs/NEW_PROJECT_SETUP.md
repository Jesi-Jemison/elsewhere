# New project setup

Use this process for every repository created from the template. It keeps GitHub and Hyper aligned without treating every repository as a separate product.

## 1. Create and identify

1. Create the repository from this template.
2. Keep one permanent branch named main. Use one temporary branch for each cohesive change.
3. Replace the sentinels in project.yaml and canonical documentation.
4. Confirm the GitHub repository ID from GitHub. Record the stable ID as github:owner/repository#repository-id.
5. Run the manifest and documentation checks.

## 2. Match Hyper before creating a record

1. Search Hyper by product name, repository URL, repository ID and known aliases.
2. If this is another repository for an existing product, link it to that record. Record the relationship and role of each repository.
3. If the name is an alias, keep the existing project identity and add the alias.
4. Create a new Hyper project only when the product is genuinely distinct.
5. Classify standards, templates, profiles and shared services as portfolio infrastructure when they do not represent a user-facing product.
6. Do not merge an umbrella, a directory and an application into one record.

## 3. Complete the Hyper record

Before feature implementation, confirm that the Hyper record has:

- Stable project identity and repository ID
- Purpose, audience, product category and boundaries
- Lifecycle phase and maturity
- Separate deployment, data, authentication and integration status
- Links to README.md, PROJECT.md, ARCHITECTURE.md and ROADMAP.md
- Six lifecycle phase reviews and evidence requirements
- Prioritised tasks with owner, next action and acceptance criteria
- Dependencies, blockers, assets and design decisions
- Release target, version criteria and review gates
- Latest checkpoint and a clear resume action

Reuse existing tasks. Do not create duplicates. Keep the project in Discovery until evidence supports progress.

## 4. Verify and maintain

Run:

```sh
node scripts/validate-project.mjs
node --test
```

Update GitHub and Hyper together after each accepted batch. Link exact commits, pull requests, test runs and deployments. Record failed checks and recovery actions. Before release, complete the approval checklist and record the owner decision.

## Automation status

The manifest enables Hyper tracking but does not create an account record. Automatic registration stays disabled until the integration can prove repository-ID matching, safe retries, duplicate prevention, preservation of manual edits, access isolation and recovery. Until then, complete the owner-led Hyper process above.
