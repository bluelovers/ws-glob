/// <reference types="node" />
import { describe, it, test } from 'node:test';
import { computeName } from '../lib/util/computeName';

describe('When parameters of invalid type are passed', function ()
{
	describe('renamer.computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should throw a TypeError', (t: test.TestContext) =>
		{
			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName({}, '*.txt', '*.out'));

			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName(1, '*.txt', '*.out'));

			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName(['bob-smith'], [], '???-*'));

			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName('bob-smith', '*-???', 0));

			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName(['bob-smith'], '', {}));

			toThrowErrorMatchingSnapshot(t, () => computeName(['bob-smith'], '???-*', ''));

			// @ts-ignore
			toThrowErrorMatchingSnapshot(t, () => computeName('bob-smith', 1, ''));

			toThrowErrorMatchingSnapshot(t, () => computeName([], '*', '*'));

		});
	});
});

/*
            Source glob doesn't match
 */
describe('When source glob does not match anything', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return empty string as result', (t: test.TestContext) =>
		{
			let result = computeName(['alx-rose.red', '_1234'], '*.????', '*');
			t.assert.strictEqual(result[0].length, 0);
			t.assert.strictEqual(result[1].length, 0);

			result = computeName('^$', '?', '?');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('.', '**??', '*?');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('123.456', '*_*', '*');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('^abc$', '???b??*', '???');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('1234', '123', '6789');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('1234', '12345', '6789');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('1234', '*2**5', '**6789');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('1234', '12?45', '?6789');
			t.assert.strictEqual(result[0].length, 0);
		});
	});
});

/*
            # of wildcards in SG < in DG
 */
describe('When number of given wildcard in destination glob is higher than in source glob', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{

		it('should throw an Error', (t: test.TestContext) =>
		{
			/************ # of ? in SG < in DG ************/

			[
				[
					'alx-rose.red', '*', '*?'
				],
				[
					'^$', '??', '???'
				],
				[
					'^bruce.wayne$', '*?*', '??'
				],
				[
					'^bruce.wayne$', '*.wayne?', '??'
				],
				[
					'uvwxyz', 'uvwxyz', '123456?'
				],
			].forEach((argv) => {
				// @ts-ignore
				toThrowErrorMatchingSnapshot(t, () => computeName(...argv));
			});





			/************ # of * in SG < in DG ************/

			[
				[
					'.', '*', '*.*'
				],
				[
					'.', '?', '?*'
				],
				[
					// ** is src glob counts as * ; but ** in dst glob remains unchanged
					'abc', '**', '**'
				],
				[
					// ***b* -> *b* in src glob; but *** in dst glob remains unchanged
					'abc', '***b*', '***'
				],
				[
					'abc', '*ab**', '***'
				],
				[
					'uvwxyz', 'uvwxyz', '123456*'
				],
			].forEach((argv) => {
				// @ts-ignore
				toThrowErrorMatchingSnapshot(t, () => computeName(...argv));
			});

		});
	});
});

/*
            # wildcard in SG >= in DG
 */
describe('When number of given wildcard in destination glob is equal or fewer than in source glob', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return computed new name', (t: test.TestContext) =>
		{
			/************ # of ? in SG >= in DG ************/
			let result = computeName('alx-rose.red', '*?', '?onald');
			t.assert.strictEqual(result[0], 'donald');
			result = computeName('.', '*?*', '?');
			t.assert.strictEqual(result[0], '.');
			result = computeName('abcdef', '*??*', '?');
			t.assert.strictEqual(result[0], 'e');
			result = computeName('^$', '?*?', '??');
			t.assert.strictEqual(result[0], '^$');
			result = computeName('^abc$', '?abc?', '?123?');
			t.assert.strictEqual(result[0], '^123$');
			result = computeName('^abc$', '**??b??*', '???');
			t.assert.strictEqual(result[0], '^ac');
			result = computeName('^abc$', '*??b??*', '?*?*?');
			t.assert.strictEqual(result[0], '^ac');
			result = computeName('.', '?**', '?');
			t.assert.strictEqual(result[0], '.');

			/************ # of * in SG >= in DG ************/
			result = computeName('.', '*?', '?*');
			t.assert.strictEqual(result[0], '.');
			result = computeName(['.'], '*?', '*');
			t.assert.strictEqual(result[0], '');
			result = computeName('123456', '*?*', '**?');
			t.assert.strictEqual(result[0], '123456');
			result = computeName('abc', '*a*b*c*', '***');
			t.assert.strictEqual(result[0], '');
			result = computeName(['abcdef', '123bf4'], '**b**f**', '***');
			t.assert.strictEqual(result[0], 'acde');
			t.assert.strictEqual(result[1], '1234');

			/*********** cases with wildcards in path **********/
			result = computeName('test/test-data/123.doc', '*t/?es?-**/*.???*', 'test/*?-*2/????.**');
			t.assert.strictEqual(result[0], 'test/test-data2/tdoc.123');
		});
	});
});

/*
            When source glob is a literal
 */
describe('When source glob is a literal', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return literally the dst glob, only if it does not contain any wildcard', (t: test.TestContext) =>
		{
			let result = computeName('uvwxyz', 'uvwxyz', '123456');
			t.assert.strictEqual(result[0], '123456');

			// but should return empty string if src glob does not match
			result = computeName('uvwxyz', 'uvwxy', '12345');
			t.assert.strictEqual(result[0].length, 0);
		});
	});
});

/*
            When destination glob is a literal
 */
describe('When destination glob is a literal', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return a literally the dst glob, the source glob matches', (t: test.TestContext) =>
		{
			let result = computeName('uvwxyz', '*', '123456');
			t.assert.strictEqual(result[0], '123456');
			result = computeName('uvwxyz', 'abc', '123456');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('uvwxyz', '???', '123456');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('uvwxyz', '*u', '123456');
			t.assert.strictEqual(result[0].length, 0);
			result = computeName('uvwxyz', '*z', '123456');
			t.assert.strictEqual(result[0], '123456');
		});
	});
});

/*
            When names is an array of string
 */
describe('When names is an array of string', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return an array of new names', (t: test.TestContext) =>
		{
			let result = computeName(['abcde', '1234', '!@#$%^&'], '*', 'uvwxyz');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0], 'uvwxyz');
			t.assert.strictEqual(result[1], 'uvwxyz');
			t.assert.strictEqual(result[2], 'uvwxyz');
			result = computeName(['abcde', '1234', '!@#$%^&'], '*', '*');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0], 'abcde');
			t.assert.strictEqual(result[1], '1234');
			t.assert.strictEqual(result[2], '!@#$%^&');
			result = computeName(['abcde', '1234', '!@#$%^&'], '???', '123???');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0].length, 0);
			t.assert.strictEqual(result[1].length, 0);
			t.assert.strictEqual(result[2].length, 0);
			result = computeName(['abcde', '1234', '!@#$%^&'], '*????', '*');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0], 'a');
			t.assert.strictEqual(result[1], '');
			t.assert.strictEqual(result[2], '!@#');
			result = computeName(['abcde', '1234', '!@#$%^&'], '???????', '???????');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0].length, 0);
			t.assert.strictEqual(result[1].length, 0);
			t.assert.strictEqual(result[2], '!@#$%^&');
			result = computeName(['abcde', '1234', '!@#$%^&'], '!@#$%^&', 'xyz');
			t.assert.strictEqual(result.length, 3);
			t.assert.strictEqual(result[0].length, 0);
			t.assert.strictEqual(result[1].length, 0);
			t.assert.strictEqual(result[2], 'xyz');
			result = computeName(['123', '5637', '893', 'abc'], '??3', '?-?');
			t.assert.strictEqual(result.length, 4);
			t.assert.strictEqual(result[0], '1-2');
			t.assert.strictEqual(result[1].length, 0);
			t.assert.strictEqual(result[2], '8-9');
			t.assert.strictEqual(result[3].length, 0);
			result = computeName(['123', '5637', '3', 'a3cd'], '??3*', '?-?-*');
			t.assert.strictEqual(result.length, 4);
			t.assert.strictEqual(result[0], '1-2-');
			t.assert.strictEqual(result[1], '5-6-7');
			t.assert.strictEqual(result[2].length, 0);
			t.assert.strictEqual(result[3].length, 0);
		});
	});
});

/*
            When "names" is a string
 */
describe('When string is passed in "names" argument', function ()
{
	describe('computeName(names, srcGlob, dstGlob)', function ()
	{
		it('should return a result array with a single element', (t: test.TestContext) =>
		{
			let result = computeName('axl-rose', '*', '*');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0], 'axl-rose');

			result = computeName('', '?', '?');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].length, 0);
		});
	});
});

function toThrowErrorMatchingSnapshot(t: test.TestContext, block: () => unknown)
{
	t.assert.throws(block, (err: any) =>
	{
		t.assert.snapshot({
			[err.name ?? 'Error']: err.message,
		});
		return true;
	});
}
