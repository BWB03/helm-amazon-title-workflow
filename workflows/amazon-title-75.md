# Amazon 75-Character Title Workflow

## Goal

Rewrite overlong Amazon product titles so the first 75 characters preserve the highest-value product and keyword terms, while lower-priority supporting details move into item highlights when appropriate.

## Inputs

- Amazon CLR file path.
- Catalog CLI v2.2.0+ output from `mobile-title-readiness`.
- Keyword/search-volume evidence from DataDive, Helium 10, or another MCP.
- Any brand, compliance, or category-specific title rules from the operator.

Before running the workflow, confirm the installed Catalog CLI exposes the query:

```bash
catalog list-queries --format json
```

If `mobile-title-readiness` is missing, upgrade Catalog CLI or install the current GitHub version:

```bash
pip install --upgrade git+https://github.com/BWB03/amazon-catalog-cli.git
```

## Steps

1. Run Catalog CLI:

```text
catalog_check(query="mobile-title-readiness", file="/path/to/catalog.xlsx")
```

2. For each affected SKU, collect:

- `all_significant_terms`
- `priority_zone_terms`
- `overflow_terms`
- current title and title character count
- existing item highlight status

3. Query keyword/search-volume tools for the extracted terms.

Use the exact original terms where possible. If a tool returns close variants, keep the original and variant side by side so the reviewer can see what changed.

4. Draft one to three title candidates per SKU.

Each title candidate must:

- be 75 characters or less including spaces,
- preserve brand and product identity,
- prioritize high-volume and high-relevance original terms,
- avoid adding unsupported claims,
- avoid changing product meaning,
- move lower-priority supporting detail into item highlights where useful.

5. Score each candidate.

Use this weighting:

- 40% retained weighted keyword value
- 25% compliance fit
- 20% readability and shopper intent
- 15% risk flags, such as missing brand, unclear product type, or compliance-sensitive claims

6. Produce a human review table.

Include old title, new title, proposed item highlights, retained terms, dropped terms, evidence sources, confidence score, and reviewer notes.

7. Stop for operator approval.

Do not update Seller Central, Vendor Central, feeds, or flat files in this v1 workflow.

## Output Contract

Return structured JSON matching `schemas/title-workflow.schema.json`, followed by a concise review table for humans.
