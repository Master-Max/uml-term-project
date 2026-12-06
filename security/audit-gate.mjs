#!/usr/bin/env node
// Dependency audit gate for the pipeline.
// Reads `yarn audit --json` output on stdin, prints a short summary, and
// exits with code 1 if any production dependency has a HIGH or CRITICAL
// advisory. Lower severities are reported but do not block the release.
// (yarn v1's own exit code counts every severity, so we decide here.)
import { createInterface } from "node:readline";

const BLOCKING = new Set(["high", "critical"]);
const found = new Map(); // advisory id -> { module, severity, title, patched }

for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  const msg = JSON.parse(line);
  if (msg.type !== "auditAdvisory") continue;
  const a = msg.data.advisory;
  found.set(a.id, {
    module: a.module_name,
    severity: a.severity,
    title: a.title,
    patched: a.patched_versions,
  });
}

const counts = {};
for (const a of found.values()) counts[a.severity] = (counts[a.severity] ?? 0) + 1;
console.log("Unique advisories by severity:", JSON.stringify(counts));

const blocking = [...found.values()].filter((a) => BLOCKING.has(a.severity));
for (const a of blocking) {
  console.log(`  [${a.severity.toUpperCase()}] ${a.module}: ${a.title} (fixed in ${a.patched})`);
}
if (blocking.length) {
  console.error(`Audit gate FAILED: ${blocking.length} high/critical advisories in production dependencies.`);
  process.exit(1);
}
console.log("Audit gate passed: no high/critical advisories in production dependencies.");
