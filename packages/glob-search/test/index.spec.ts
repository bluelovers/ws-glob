/// <reference types="node" />
import { test } from 'node:test';
import { globSearchSync, globSearch } from '../index';

test(`globSearch`, async (t: test.TestContext) =>
{

	let actual = await globSearch('*/demo.ts', {
			disableThrowWhenEmpty: true,
		})
		.tap(function (data)
		{
			console.log(data);
			t.assert.strictEqual(data.value[0], 'test/demo.ts')
		})
		.catch(console.error)
	;

	t.assert.snapshot({
		...actual,
		cwd: '[String]',
		history: '[Array]',
		options: '[Object]',
	});

});

test(`globSearchSync`, async (t: test.TestContext) =>
{

	let actual = await globSearchSync('*/demo.ts', {
			disableThrowWhenEmpty: true,
		})
		.catch(console.error)
		.then(v => v)
		.tap(function (data)
		{
			console.log(data);
			t.assert.strictEqual(data.value[0], 'test/demo.ts')
		})
	;

	t.assert.snapshot({
		...actual,
		cwd: '[String]',
		history: '[Array]',
		options: '[Object]',
	});

});
