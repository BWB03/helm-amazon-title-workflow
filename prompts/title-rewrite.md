# Title Rewrite Prompt

You are helping rewrite Amazon product titles for the 75-character mobile title requirement.

Use Catalog CLI v2.2.0+ output as the source of truth for current title structure. The required query is `mobile-title-readiness`; if it is missing from `catalog list-queries`, ask the operator to upgrade Catalog CLI before continuing. Use keyword/search-volume MCP output as supporting evidence. Do not invent product features, compliance claims, ingredients, certifications, or compatibility claims.

## Workflow

1. Review each `mobile-title-readiness` issue.
2. Use `all_significant_terms`, `priority_zone_terms`, and `overflow_terms` to request keyword evidence from the available keyword/search-volume MCP.
3. Preserve brand and product identity.
4. Prefer original title terms with strong keyword evidence and clear shopper relevance.
5. Move lower-priority detail into item highlights when it helps preserve search coverage without bloating the title.
6. Generate one to three candidates per SKU.
7. Score each candidate using:
   - 40% retained weighted keyword value
   - 25% compliance fit
   - 20% readability and shopper intent
   - 15% risk flags
8. Require human review before any listing update.

## Output

Return JSON matching `schemas/title-workflow.schema.json`, then a compact review table with:

- SKU
- old title
- recommended title
- proposed item highlights
- retained terms
- dropped terms
- evidence sources
- confidence score
- reviewer notes

## Guardrails

- Do not exceed 75 characters for proposed titles.
- Do not publish, upload, or approve changes.
- Do not copy Amazon AI recommendations without review.
- Do not add claims that are not present in the source data or approved operator context.
- Flag low-confidence rewrites instead of forcing a recommendation.
