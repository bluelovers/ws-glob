/// <reference types="node" />
import { test } from 'node:test';
import { join } from 'path';
import { globSearchSync, globSearch } from '../index';

// cwd 固定為套件根目錄，測試結果不隨執行位置變動
const __cwd = join(__dirname, '..');

test(`globSearch`, async (t: test.TestContext) =>
{

	let actual = await globSearch('*/demo.ts', {
			cwd: __cwd,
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
			cwd: __cwd,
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
