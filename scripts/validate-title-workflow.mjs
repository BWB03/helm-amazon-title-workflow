#!/usr/bin/env node

const TITLE_MAX = 75;
const HIGHLIGHTS_MAX = 125;
const PROHIBITED_TITLE_CHARS = new Set(["!", "$", "?", "_", "{", "}", "^", "¬", "¦"]);

function characterCount(value) {
  return Array.from(value || "").length;
}

function contains(value, term) {
  return (value || "").toLocaleLowerCase().includes(term.toLocaleLowerCase());
}

function validateRow(row, source) {
  const title = row.recommended_title || "";
  const highlights = row.proposed_item_highlights || "";
  const brand = row.brand || source.brand || "";
  const protectedTerms = row.protected_terms || source.protected_terms || [];
  const failures = [];
  const warnings = [];

  if (!title.trim()) failures.push("TITLE_EMPTY");
  if (title !== title.trim()) failures.push("TITLE_SURROUNDING_WHITESPACE");
  if (characterCount(title) > TITLE_MAX && row.title_limit_applicability !== "likely_media_exempt") {
    failures.push(`TITLE_TOO_LONG:${characterCount(title)}/${TITLE_MAX}`);
  }
  if (characterCount(highlights) > HIGHLIGHTS_MAX) {
    failures.push(`ITEM_HIGHLIGHTS_TOO_LONG:${characterCount(highlights)}/${HIGHLIGHTS_MAX}`);
  }

  for (const character of title) {
    if (PROHIBITED_TITLE_CHARS.has(character)) {
      failures.push(`TITLE_PROHIBITED_CHARACTER:${character}`);
    }
  }

  if (brand && !contains(title, brand)) failures.push(`BRAND_MISSING:${brand}`);
  for (const term of protectedTerms) {
    if (!contains(title, term)) failures.push(`PROTECTED_TERM_MISSING:${term}`);
  }

  if (row.title_limit_applicability === "likely_media_exempt") {
    warnings.push("LIKELY_MEDIA_EXEMPT: confirm category before approving a title over 75 characters");
  }
  if (row.title_limit_applicability === "category_unverified") {
    warnings.push("CATEGORY_UNVERIFIED: confirm the listing is not media before approving");
  }
  return {
    sku: row.sku || null,
    valid: failures.length === 0,
    hard_failures: failures,
    warnings,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const inputIndex = args.indexOf("--input");
  const asJson = args.includes("--json");

  if (inputIndex < 0 || !args[inputIndex + 1]) {
    console.error("Usage: node scripts/validate-title-workflow.mjs --input review-result.json [--json]");
    process.exitCode = 1;
    return;
  }

  const { readFile } = await import("node:fs/promises");
  let document;
  try {
    document = JSON.parse(await readFile(args[inputIndex + 1], "utf8"));
  } catch (error) {
    console.error(`Could not read workflow result: ${error.message}`);
    process.exitCode = 1;
    return;
  }

  const source = document.source || {};
  const results = Array.isArray(document.results) ? document.results : [];
  const validations = results.map((row) => validateRow(row, source));
  const failed = validations.filter((result) => !result.valid);
  const output = {
    total: validations.length,
    passed: validations.length - failed.length,
    failed: failed.length,
    results: validations,
  };

  if (asJson) {
    console.log(JSON.stringify(output, null, 2));
  } else {
    for (const result of validations) {
      const label = result.sku || "row";
      console.log(`${result.valid ? "PASS" : "FAIL"} ${label}`);
      for (const failure of result.hard_failures) console.log(`  failure: ${failure}`);
      for (const warning of result.warnings) console.log(`  warning: ${warning}`);
    }
    console.log(`\n${output.passed}/${output.total} rows passed.`);
  }

  process.exitCode = failed.length ? 2 : 0;
}

main();
