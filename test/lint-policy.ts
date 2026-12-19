import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Keep invalid TypeScript on stdin, outside the compiler and the npm-only Vitest suite.
function lint(input: string) {
	return spawnSync(
		"bun",
		[
			"lint",
			"--no-script",
			"--type-aware",
			"--deny-warnings",
			"--no-color",
			"--stdin",
			"--stdin-filename=test/probe.test.ts",
			"--format=unix",
		],
		{ input, encoding: "utf8", timeout: 15_000 },
	);
}

const rejected = {
	"eslint(sort-imports)": 'import { resolve, join } from "node:path"; export { join, resolve };',
	"eslint(prefer-const)": "export let value = 1;",
	"typescript(no-non-null-assertion)": "export const first = (items: string[]) => items[0]!;",
	"typescript(consistent-type-imports)": 'import { Stats } from "node:fs"; export type FileInfo = Stats;',
	"typescript(no-explicit-any)": "export type Value = any;",
	"eslint(eqeqeq)": "export const zero = (n: number) => n == 0;",
	"eslint(no-var)": "export var count = 0;",
	"eslint(no-debugger)": "debugger;",
	"eslint(no-unused-vars)": 'import { readFile } from "node:fs/promises";',
	"eslint(no-undef)": "export const copy = missingValue;",
	"typescript(no-floating-promises)": "export function queue() { Promise.resolve(1); }",
	"typescript(ban-ts-comment)": "// @ts-expect-error: not permitted here\nexport const x = 1;",
	"vitest(no-focused-tests)": 'it.only("focused", () => {});',
	"vitest(no-disabled-tests)": 'it.skip("disabled", () => {});',
	"vitest(no-duplicate-hooks)": "beforeEach(() => {}); beforeEach(() => {});",
};

// Load the type checker just once for the negative cases. A parse error alone is not a pass.
const invalid = lint(['import { beforeEach, it } from "vitest";', ...Object.values(rejected)].join("\n"));
assert.equal(invalid.status, 1, invalid.error?.message || invalid.stderr || invalid.stdout);
for (const rule of Object.keys(rejected)) {
	assert.ok(invalid.stdout.includes(`[Error/${rule}]`), `${rule}: ${invalid.stdout}`);
}

// The four explicit exceptions in the original policy must remain legal together.
const allowed = lint(String.raw`
	import * as fs from "fs";
	export interface Marker {}
	export const read = fs["readFile"];
	export const control = /\x00/;
`);
assert.equal(allowed.status, 0, allowed.error?.message || allowed.stderr || allowed.stdout);

const formatted = spawnSync("bun", ["fmt", "--no-script", "--stdin-filepath=src/probe.ts"], {
	input: 'import { z } from "z";\nimport { a } from "a";\nexport function sum(){return a+z}',
	encoding: "utf8",
	timeout: 15_000,
});
assert.equal(formatted.status, 0, formatted.error?.message || formatted.stderr);
assert.equal(
	formatted.stdout,
	'import { a } from "a";\nimport { z } from "z";\nexport function sum() {\n\treturn a + z;\n}\n',
);
