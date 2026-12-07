# Decision register

Record durable product or technical decisions. Hyper is the decision log for the portfolio. Link the Hyper decision here instead of duplicating its history.

| ID | Decision | Reason | Date | Evidence | Review trigger |
| --- | --- | --- | --- | --- | --- |
| D-001 | Hyper registration stays manual until live acceptance proves safe automatic registration. | The template flag alone does not create or safely update an account record. | 2026-12-07 | [Integration register](INTEGRATIONS.md) | Run identity, retry, isolation and manual-edit preservation tests |
| D-002 | Root files are canonical. Supporting docs link to them. | One current source is easier to maintain. | 2026-12-07 | [README](../README.md) | Review if the repository needs a different structure |
| D-003 | Release tags use semantic versioning. | A simple version path separates beta from the first approved release. | 2026-12-07 | [Release checklist](RELEASE_CHECKLIST.md) | Review after first release |

Add product-specific decisions in Hyper when the project is initialised.