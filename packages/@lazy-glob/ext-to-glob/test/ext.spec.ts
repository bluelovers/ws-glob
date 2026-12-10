//@noUnusedParameters:false
/// <reference types="node" />

import { test } from 'node:test';
import { basename, extname } from 'path';
import { extToGlob, extToRegexpPattern, removeDotFromExtensions } from '../src/index';

const demo = [
	".cts", ".mts", ".umd.ts", ".ts", ".tsx", ".jsx", ".cjs", ".mjs", ".umd.js", ".js"
] as const;

test(`extToGlob`, (t: test.TestContext) =>
{

	let actual = extToGlob(demo);

	t.assert.snapshot(actual);

});

test(`extToRegexpPattern`, (t: test.TestContext) =>
{

	let actual = extToRegexpPattern(demo);

	t.assert.snapshot(actual);

});

test(`removeDotFromExtensions`, (t: test.TestContext) =>
{

	let actual = removeDotFromExtensions(demo);

	t.assert.snapshot(actual);

});
