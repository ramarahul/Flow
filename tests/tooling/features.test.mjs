import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

function readCatalog(markdown) {
  const sections = markdown.split(/^## Retired features\s*$/m);
  assert.equal(sections.length, 2, "Expected one Retired features section");
  const features = new Map();
  for (const [index, section] of sections.entries()) {
    for (const match of section.matchAll(
      /^### (F-\d{3,}) [^\r\n]+\r?\n([\s\S]*?)(?=^#{1,3} |(?![\s\S]))/gm,
    )) {
      const [, id, body] = match;
      assert.ok(!features.has(id), `Duplicate feature ID ${id}`);
      const retired = index === 1;
      if (retired) {
        assert.match(
          body,
          /^Approval: (?:\[[^\]\r\n]+\]\(https:\/\/[^\s)]+\)|\d{4}-\d{2}-\d{2} — \S[^\r\n]*)\r?$/m,
          `${id} needs an approval link or a dated record of the approved scope`,
        );
      }
      features.set(id, retired);
    }
  }
  assert.ok(features.size > 0, "Expected numbered features");
  return features;
}

function preserveIds(previous, current) {
  for (const [id, retired] of previous) {
    assert.ok(current.has(id), `${id} is missing. Retain the ID in the catalog.`);
    if (retired)
      assert.equal(current.get(id), true, `${id} is retired and cannot be reused`);
  }
}

test("the feature catalog preserves IDs and records retirements", () => {
  const current = readCatalog(
    readFileSync(new URL("../../FEATURES.md", import.meta.url), "utf8"),
  );
  const base = process.env.FLOW_FEATURE_BASE;
  if (!base) return;
  assert.match(base, /^[a-f0-9]{40}$/i, "Expected a full base commit SHA");
  const git = (args) => execFileSync("git", args, { encoding: "utf8" });
  // The first PR to introduce the catalog has no previous IDs.
  if (git(["ls-tree", "--name-only", base, "--", "FEATURES.md"]).trim()) {
    preserveIds(readCatalog(git(["show", `${base}:FEATURES.md`])), current);
  }
});

test("rejects duplicate IDs, missing IDs, and unapproved retirements", () => {
  const active = "### F-001 Timer\n\nStarts a countdown.\n";
  const retired = "\n## Retired features\n\n";
  const previous = readCatalog(active + retired);
  assert.throws(() => readCatalog(active + active + retired), /Duplicate feature ID/);
  assert.throws(() => preserveIds(previous, new Map()), /F-001 is missing/);
  assert.throws(() => readCatalog(retired + active), /needs an approval link/);
  const approved = readCatalog(
    retired + active + "Approval: 2026-12-12 — Remove timer.\n",
  );
  preserveIds(previous, approved);
  assert.throws(() => preserveIds(approved, previous), /cannot be reused/);
});
