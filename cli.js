#!/usr/bin/env node
import { nextPrNumber } from "./index.js";

const args = process.argv.slice(2);

if (args.length !== 1 || args[0] === "-h" || args[0] === "--help") {
  console.log(`Usage: next-pr-number <owner/repo>

Predicts the next pull request number for a GitHub repository.

Examples:
  next-pr nodejs/node
  next-pr https://github.com/nodejs/node

Set GITHUB_TOKEN to raise the API rate limit.`);
  process.exit(args.length === 1 ? 0 : 1);
}

try {
  console.log(await nextPrNumber(args[0]));
} catch (err) {
  console.error(`error: ${err.message}`);
  process.exit(1);
}