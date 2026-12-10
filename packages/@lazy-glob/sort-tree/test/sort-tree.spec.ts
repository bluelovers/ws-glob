/// <reference types="node" />
import { describe, test } from 'node:test';
import { inspect } from 'util'
import sortTree from '../index';

describe(`no empty`, () =>
{
	[
		[
			'packages/@yarn-tool/ws-changed/lib/',
			'packages/@yarn-tool/ws-changed/',
			'packages/ws-pkg-list/lib/',
			'packages/@yarn-tool/find-root/',
		],
	].forEach(ls =>
	{

		test(inspect(ls), (t: test.TestContext) =>
		{
			const len = ls.length;

			let expected = ls.slice();
			let actual = sortTree(ls);

			t.assert.strictEqual(actual.length, len);
			t.assert.deepStrictEqual(actual.slice().sort(), expected.slice().sort());
			t.assert.snapshot(actual);

		});

	})

})
