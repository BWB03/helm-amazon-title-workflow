import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryDirectory = dirname(testDirectory);
const validatorPath = join(repositoryDirectory, "scripts", "validate-title-workflow.mjs");
const samplePath = join(repositoryDirectory, "examples", "sample-rewrite-result.json");

function validate(inputPath) {
  return spawnSync(process.execPath, [validatorPath, "--input", inputPath, "--json"], {
    encoding: "utf8",
  });
}

test("published sample passes the validation gate", () => {
  const result = validate(samplePath);

  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).failed, 0);
});

test("over-limit or prohibited proposals fail the validation gate", async () => {
  const directory = await mkdtemp(join(tmpdir(), "title-workflow-"));
  const inputPath = join(directory, "invalid-result.json");
  const invalidResult = {
    source: { brand: "Acme", protected_terms: ["water bottle"] },
    results: [{
      sku: "BAD-1",
      recommended_title: `Acme ${"x".repeat(71)}!`,
      proposed_item_highlights: "x".repeat(126),
      title_limit_applicability: "standard_limit",
    }],
  };

  try {
    await writeFile(inputPath, JSON.stringify(invalidResult));
    const result = validate(inputPath);
    const output = JSON.parse(result.stdout);

    assert.equal(result.status, 2);
    assert.equal(output.failed, 1);
    assert.match(output.results[0].hard_failures.join(" "), /TITLE_TOO_LONG/);
    assert.match(output.results[0].hard_failures.join(" "), /ITEM_HIGHLIGHTS_TOO_LONG/);
    assert.match(output.results[0].hard_failures.join(" "), /TITLE_PROHIBITED_CHARACTER/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
