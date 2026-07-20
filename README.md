# Helm Amazon Title Workflow

Free Helm workflow example for Amazon operators preparing for the 75-character title change.

Use Catalog CLI to audit your CLR, then use your existing Amazon and keyword MCPs to rewrite titles with evidence.

## Why This Exists

Amazon has announced that, starting July 27, 2026, product titles in non-media categories should be 75 characters or less including spaces. Amazon also describes item highlights as an additional 125 searchable characters for supporting detail.

This repository gives the community a practical, open workflow:

1. Audit a Category Listing Report with Catalog CLI.
2. Identify titles that need rewrite review.
3. Preserve the strongest existing title terms.
4. Pull keyword/search-volume evidence from tools such as DataDive, Helium 10, or another MCP.
5. Draft shorter title candidates and item highlights.
6. Run a deterministic validation pass for character budgets, protected terms, and supported title characters.
7. Require human review before anything is changed in Seller Central or Vendor Central.

## Requirements

- A local Amazon Category Listing Report (`.xlsx` or `.xlsm`).
- Catalog CLI v2.2.0 or newer installed. This is the version that adds the `mobile-title-readiness` query:

```bash
pip install amazon-catalog-cli
```

Verify the query is available:

```bash
catalog --version
catalog list-queries --format json
```

If `mobile-title-readiness` is not listed yet, upgrade Catalog CLI or install the current GitHub version:

```bash
pip install --upgrade git+https://github.com/BWB03/amazon-catalog-cli.git
```

- Optional but recommended: Catalog CLI MCP configured in Claude:

```bash
catalog setup-claude
```

- A keyword/search-volume source available through your own workflow or MCP.
- Node.js 18+ to run the optional deterministic validation script.

## Quick Start

Run the audit:

```bash
catalog check mobile-title-readiness /path/to/catalog.xlsx --format json
```

Or through MCP:

```text
catalog_check(query="mobile-title-readiness", file="/path/to/catalog.xlsx")
```

Then use:

- `workflows/amazon-title-75.md` for the full operator workflow.
- `prompts/title-rewrite.md` as the Claude/MCP prompt.
- `schemas/title-workflow.schema.json` for structured outputs.
- `examples/` for sample inputs and outputs.

## Validation

The workflow treats Item Highlights as one aggregate, searchable field with a
125-character budget, not multiple 125-character fields. After generating a
review result, validate it before approval:

```bash
node scripts/validate-title-workflow.mjs --input examples/sample-rewrite-result.json
```

The validator checks the title and aggregate Item Highlights budgets, title
whitespace, Catalog CLI's known prohibited title characters, required brand
presence, and user-supplied protected terms. It intentionally does not claim
to prove ranking impact or category-specific compliance.

Run the validator tests with:

```bash
node --test tests/validate-title-workflow.test.mjs
```

## Human Review Required

This workflow does not publish changes, submit feed updates, or approve Amazon AI recommendations. It produces review-ready recommendations for an operator to accept, edit, or reject.

## What Stays Outside This Repo

This is a public Helm workflow example, not the private Helm harness. It does not include hosted orchestration, memory, monitoring, source credentials, writeback, billing, or customer-specific rules.
