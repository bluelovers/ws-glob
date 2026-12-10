/// <reference types="node" />
/*
 * ----------------------------------------------------------------------------------------------------
 * ------------------------------- Argument Handling Test Cases for capture() -------------------------
 * ----------------------------------------------------------------------------------------------------
 */
import { describe, it, test } from 'node:test';
import { capture } from '../lib/util/capture';
import { deconstruct } from '../lib/util/deconstruct';

describe('When receiving multiple names', function ()
{
	describe('capture()', function ()
	{
		it('should return a number of results matching number of names received', (t: test.TestContext) =>
		{
			let result = capture(['marge.json', 'barney.txt'], '*.t?t');
			t.assert.strictEqual(result.length, 2);

			result = capture(['marge.json', 'barney.txt', 'maggie.doc'], '?.js');
			t.assert.strictEqual(result.length, 3);

			result = capture(['bart.bar', 'lisa', 'maggie.', 'mr.burns'], '*');
			t.assert.strictEqual(result.length, 4);
		});
	});
});

describe('When array of names is empty', function ()
{
	describe('capture()', function ()
	{
		it('should return null', (t: test.TestContext) =>
		{
			let result = capture([], '*.ex?');
			t.assert.strictEqual(result, null);
		});
	});
});

describe('When first argument is not an array', function ()
{
	describe('capture()', function ()
	{
		it('should return null', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture('bob', '*.js');
			t.assert.strictEqual(result, null);
			// @ts-ignore
			result = capture('', '*');
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture(10, '*.txt');
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture({}, '*.js');
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture();
			t.assert.strictEqual(result, null);
		});
	});
});

describe('When receiving anything other than non-empty string as 2nd argument', function ()
{
	describe('capture()', function ()
	{
		it('should return null', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture(['bob'], 2);
			t.assert.strictEqual(result, null);

			result = capture(['bob'], '');
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture(['bob'], []);
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture(['bob'], {});
			t.assert.strictEqual(result, null);

			// @ts-ignore
			result = capture(['bob']);
			t.assert.strictEqual(result, null);
		});
	});
});
/*
 * ----------------------------------------------------------------------------------
 * ------------------------- Test cases for * wildcard ------------------------------
 * ----------------------------------------------------------------------------------
 */
describe('When * wildcard matches multiple characters', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an array of {type: "wildcard", pattern: "*", match: <matched_str>}', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '*.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'homer' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer*');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: '.js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'h*s');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: 'omer.j' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['lisa', 'maggie.', 'x'], '*');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'lisa' });
			t.assert.deepStrictEqual(result[1].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'maggie.' });
			t.assert.deepStrictEqual(result[2].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'x' });
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[1].hasMatch(), true);
			t.assert.strictEqual(result[2].hasMatch(), true);
		});
	});
});

describe('When * wildcard matches a single character', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an array of {type: "wildcard", pattern: "*", match: <matched_char>}', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '*omer.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'h' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer*js');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: '.' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer.j*');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});
	});
});

describe('When * wildcard matches no character', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an array of {type: "wildcard", pattern: "*", match: ""} because * matches zero or more characters', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '*homer.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer*.js');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer.js*');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});
	});
});

describe('When ** is specified', function ()
{
	describe('capture()', function ()
	{
		it('should treat ** like *, e.g. {type: "wildcard", pattern: "*", match: <matched_str>}', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '**.js');
			t.assert.strictEqual(result[0].getGroups().length, 2);
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'homer' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer**js');
			t.assert.strictEqual(result[0].getGroups().length, 3);
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: '.' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer?js**');
			t.assert.strictEqual(result[0].getGroups().length, 4);
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['abcdef', '123bf4'], '**b**f***');
			t.assert.strictEqual(result.length, 2);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[0].getGroups().length, 5);
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'a' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: 'b', match: 'b' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '*', match: 'cde' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'literal', pattern: 'f', match: 'f' });
			t.assert.deepStrictEqual(result[0].getGroups()[4], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[1].hasMatch(), true);
			t.assert.strictEqual(result[1].getGroups().length, 5);
			t.assert.deepStrictEqual(result[1].getGroups()[0], { type: 'wildcard', pattern: '*', match: '123' });
			t.assert.deepStrictEqual(result[1].getGroups()[1], { type: 'literal', pattern: 'b', match: 'b' });
			t.assert.deepStrictEqual(result[1].getGroups()[2], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.deepStrictEqual(result[1].getGroups()[3], { type: 'literal', pattern: 'f', match: 'f' });
			t.assert.deepStrictEqual(result[1].getGroups()[4], { type: 'wildcard', pattern: '*', match: '4' });
		});
	});
});

describe('When * wildcard is used in glob pattern', function ()
{
	describe('capture()[x].getAsterisk()', function ()
	{
		it('should return { type, pattern, match } with pattern="*" for every instances of *', (t: test.TestContext) =>
		{
			let result = capture(['homersimpsons.txt'], '*hom??*m*.?**?');
			t.assert.deepStrictEqual(result[0].getAsterisk()[0], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.deepStrictEqual(result[0].getAsterisk()[1], { type: 'wildcard', pattern: '*', match: 'si' });
			t.assert.deepStrictEqual(result[0].getAsterisk()[2], { type: 'wildcard', pattern: '*', match: 'psons' });
			t.assert.deepStrictEqual(result[0].getAsterisk()[3], { type: 'wildcard', pattern: '*', match: 'x' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture([''], '***');
			t.assert.strictEqual(result[0].getAsterisk().length, 1);
			t.assert.deepStrictEqual(result[0].getAsterisk()[0], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});

		it('should return empty array if glob does not match', (t: test.TestContext) =>
		{
			let result = capture(['Bomersimpsons.txt'], '*hom??*m*.?**?');
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});

		it('should return empty array if no * wildcard used', (t: test.TestContext) =>
		{
			let result = capture(['homer.txt'], 'homer.???');
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), true);
		});

		it('should return empty array when invalid names used for capture()', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture([11], '*');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture([{}, 'bob'], '**');
			t.assert.strictEqual(result.length, 2);
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
			t.assert.strictEqual(result[1].hasMatch(), true);
			t.assert.notStrictEqual(result[1].getAsterisk().length, 0);
		});
	});
});

/*
 * ------------------------------------------------------------------------------
 * ------------------- Tests cases for ? wildcard -------------------------------
 * ------------------------------------------------------------------------------
 */
describe('When ? wildcard matches one character', function ()
{
	describe('capture()[x].getGroups', function ()
	{
		it('should return an array of {type: "wildcard", pattern: "?", match: <matched_char>}', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '?omer.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'h' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer?js');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer.j?');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['.', 'x'], '?');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.deepStrictEqual(result[1].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'x' });
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[1].hasMatch(), true);
		});
	});
});

describe('When ? wildcard matches no character', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return empty array (i.e. no match)', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '?homer.js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'homer.js?');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'homer?.js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['bart'], '?????');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});
	});
});

describe('When ? wildcards do not match enough characters', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return empty array (i.e. no match)', (t: test.TestContext) =>
		{
			let result = capture(['barney.beer'], '?');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer'], '???');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});
	});
});

describe('When multiple ? wildcards are used', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return empty array (i.e. no match), if one or more ? have no match', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '??omer.js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'homer.j??');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'home??.js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '??????????');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '??homer?js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '??mer.js??');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});

		it('should return in an array of {type: "wildcard", pattern: "?", match: <matched_char>} for each ?, if all of them have a match', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], 'ho?er?js');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 'm' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'h??e???s');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 'o' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 'm' });
			t.assert.deepStrictEqual(result[0].getGroups()[4], { type: 'wildcard', pattern: '?', match: 'r' });
			t.assert.deepStrictEqual(result[0].getGroups()[5], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.deepStrictEqual(result[0].getGroups()[6], { type: 'wildcard', pattern: '?', match: 'j' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '????????');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 'o' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 'm' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '?', match: 'e' });
			t.assert.deepStrictEqual(result[0].getGroups()[4], { type: 'wildcard', pattern: '?', match: 'r' });
			t.assert.deepStrictEqual(result[0].getGroups()[5], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.deepStrictEqual(result[0].getGroups()[6], { type: 'wildcard', pattern: '?', match: 'j' });
			t.assert.deepStrictEqual(result[0].getGroups()[7], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});
	});
});

describe('When ? wildcard is used in glob pattern', function ()
{
	describe('capture()[x].getQuestionMark()', function ()
	{
		it('should return { type, pattern, match } with pattern="?" for every instances of ?', (t: test.TestContext) =>
		{
			let result = capture(['homersimpsons.tx$'], '*hom??*m*.?**?');
			t.assert.deepStrictEqual(result[0].getQuestionMark()[0], { type: 'wildcard', pattern: '?', match: 'e' });
			t.assert.deepStrictEqual(result[0].getQuestionMark()[1], { type: 'wildcard', pattern: '?', match: 'r' });
			t.assert.deepStrictEqual(result[0].getQuestionMark()[2], { type: 'wildcard', pattern: '?', match: 't' });
			t.assert.deepStrictEqual(result[0].getQuestionMark()[3], { type: 'wildcard', pattern: '?', match: '$' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});

		it('should return empty array if glob does not match', (t: test.TestContext) =>
		{
			let result = capture(['Bomersimpsons.txt'], '*hom??*m*.?**?');
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture([''], '?');
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['^omer$'], '???????');
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});

		it('should return empty array if no ? wildcard used', (t: test.TestContext) =>
		{
			let result = capture(['homer.txt'], 'homer.*');
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), true);
		});

		it('should return empty array when invalid names used for capture()', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture([11], '?');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture([{}, 'bob'], '???');
			t.assert.strictEqual(result.length, 2);
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
			t.assert.strictEqual(result[1].hasMatch(), true);
			t.assert.notStrictEqual(result[1].getQuestionMark().length, 0);
		});
	});
});

/*
 * --------------------------------------------------------------------------------------
 * ------------------------------- Test cases for literals ------------------------------
 * --------------------------------------------------------------------------------------
 */
describe('When the literal part is matched', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return in an array of {type: "literal", pattern: <literal_str>, match: <matched_str>}', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], 'homer.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer.js', match: 'homer.js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer..js'], 'homer..js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer..js', match: 'homer..js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '*.js');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: '.js', match: '.js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'h**');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'h', match: 'h' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '*o*');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: 'o', match: 'o' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '?omer.??');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: 'omer.', match: 'omer.' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['a', 'a'], 'a');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'a', match: 'a' });
			t.assert.deepStrictEqual(result[1].getGroups()[0], { type: 'literal', pattern: 'a', match: 'a' });
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[1].hasMatch(), true);

			result = capture(['pop(tarts)TXT', ')Tpop(tarts'], 'pop(tarts)TXT');
			t.assert.strictEqual(result.length, 2);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[0].getGroups().length, 1);
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'pop(tarts)TXT', match: 'pop(tarts)TXT' });

			result = capture([')whe(re(is)my)sweet()(pop((tarts))TXT'], ')whe(re(is)my)sweet()(pop((tarts))TXT');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[0].getGroups().length, 1);
			t.assert.deepStrictEqual(result[0].getGroups()[0],
				{
					type: 'literal',
					pattern: ')whe(re(is)my)sweet()(pop((tarts))TXT',
					match: ')whe(re(is)my)sweet()(pop((tarts))TXT',
				},
			);

			// Glob: contains\\\\backward\\slashes\\ (equals code 'contains\\\\\\\\backward\\\\slashes\\\\') should match contains\\backward\slashes\
			result = capture(['contains\\\\backward\\slashes\\'], 'contains\\\\\\\\backward\\\\slashes\\\\');

			console.dir(result)

			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[0].getGroups().length, 1);
			t.assert.deepStrictEqual(result[0].getGroups()[0],
				{
					type: 'literal',
					pattern: 'contains\\\\\\\\backward\\\\slashes\\\\',
					match: 'contains\\\\backward\\slashes\\',
				},
			);

			result = capture([')mix\\(of)\\\\parens(and\\\\)sla(she(\\s)\\)'], ')mix\\\\(of)\\\\\\\\parens(and\\\\\\\\)sla(she(\\\\s)\\\\)');

			console.dir(result)

			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[0].getGroups().length, 1);
			t.assert.deepStrictEqual(result[0].getGroups()[0],
				{
					type: 'literal',
					pattern: ')mix\\\\(of)\\\\\\\\parens(and\\\\\\\\)sla(she(\\\\s)\\\\)',
					match: ')mix\\(of)\\\\parens(and\\\\)sla(she(\\s)\\)',
				},
			);
		});
	});
});

describe('When the literal part has no match', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an empty array', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], 'homar.js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*.j');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'o*');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*a*');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*.');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '?omar.??');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '?i*');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'homer');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['pop(tarts)TXT', ')Tpop(tarts'], 'pop(tarts)TXT');
			t.assert.strictEqual(result.length, 2);
			t.assert.strictEqual(result[1].getGroups().length, 0);
			t.assert.strictEqual(result[1].hasMatch(), false);
		});
	});
});

describe('When multiple literal parts matched', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return in an array of {type: "literal", pattern: <literal_str>, match: <matched_str>} for each literal match', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], 'h*s');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'h', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'literal', pattern: 's', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'home**js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'home', match: 'home' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'literal', pattern: 'js', match: 'js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'homer?js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer', match: 'homer' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'literal', pattern: 'js', match: 'js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'ho?e??js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'ho', match: 'ho' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'literal', pattern: 'e', match: 'e' });
			t.assert.deepStrictEqual(result[0].getGroups()[5], { type: 'literal', pattern: 'js', match: 'js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '*ho?e*?s');
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: 'ho', match: 'ho' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'literal', pattern: 'e', match: 'e' });
			t.assert.deepStrictEqual(result[0].getGroups()[6], { type: 'literal', pattern: 's', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});
	});
});

describe('When literal parts contain "^" and "$" characters', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return in an array of {type: "literal", pattern: <literal_str>, match: <matched_str>} for each literal match)', (t: test.TestContext) =>
		{
			let result = capture(['homer^.js'], 'homer^.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer^.js', match: 'homer^.js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.$js'], 'homer.$js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer.$js', match: 'homer.$js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['^homer.js'], '^homer.js');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: '^homer.js', match: '^homer.js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.as$'], 'homer.as$');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'homer.as$', match: 'homer.as$' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['^homer.as$'], '^homer.as$');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: '^homer.as$', match: '^homer.as$' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['$homer.as^'], '$homer.as^');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: '$homer.as^', match: '$homer.as^' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});
	});

	describe('capture()[x].getGroups()', function ()
	{
		it('should return an empty array if not matching', (t: test.TestContext) =>
		{
			let result = capture(['homer.txt'], '^homer.txt$');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.txt'], '$homer.txt^');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['^^homer.txt$$'], '^homer.txt$');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});
	});
});

/*
 * -------------------------------------------------------------------------------------------
 * ------------------------ Tests mixed wildcards and literals -------------------------------
 * -------------------------------------------------------------------------------------------
 */
describe('When a mix of wildcards and literal parts are used in glob pattern', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an array of {type, pattern, match} for each part of the pattern, if all parts match', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '*.?s');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'homer' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: '.', match: '.' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 'j' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'literal', pattern: 's', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], 'h*?');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'literal', pattern: 'h', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: 'omer.j' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '?**?');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '*', match: 'omer.j' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '???*??**???');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 'o' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 'm' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.deepStrictEqual(result[0].getGroups()[4], { type: 'wildcard', pattern: '?', match: 'e' });
			t.assert.deepStrictEqual(result[0].getGroups()[5], { type: 'wildcard', pattern: '?', match: 'r' });
			t.assert.deepStrictEqual(result[0].getGroups()[6], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.deepStrictEqual(result[0].getGroups()[7], { type: 'wildcard', pattern: '?', match: '.' });
			t.assert.deepStrictEqual(result[0].getGroups()[8], { type: 'wildcard', pattern: '?', match: 'j' });
			t.assert.deepStrictEqual(result[0].getGroups()[9], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['homer.js'], '?o??r**.*');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '?', match: 'h' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'literal', pattern: 'o', match: 'o' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 'm' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '?', match: 'e' });
			t.assert.deepStrictEqual(result[0].getGroups()[4], { type: 'literal', pattern: 'r', match: 'r' });
			t.assert.deepStrictEqual(result[0].getGroups()[5], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.deepStrictEqual(result[0].getGroups()[6], { type: 'literal', pattern: '.', match: '.' });
			t.assert.deepStrictEqual(result[0].getGroups()[7], { type: 'wildcard', pattern: '*', match: 'js' });
			t.assert.strictEqual(result[0].hasMatch(), true);

			result = capture(['bart.bar', 'lisa', 'maggie.', 'mr.burns'], '*.');
			t.assert.deepStrictEqual(result[2].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'maggie' });
			t.assert.deepStrictEqual(result[2].getGroups()[1], { type: 'literal', pattern: '.', match: '.' });
			t.assert.strictEqual(result[2].hasMatch(), true);
			t.assert.strictEqual(result[0].hasMatch(), false);
			t.assert.strictEqual(result[1].hasMatch(), false);
			t.assert.strictEqual(result[3].hasMatch(), false);

			// * is greedy
			result = capture(['homer.js'], '*??*');
			t.assert.deepStrictEqual(result[0].getGroups()[0], { type: 'wildcard', pattern: '*', match: 'homer.' });
			t.assert.deepStrictEqual(result[0].getGroups()[1], { type: 'wildcard', pattern: '?', match: 'j' });
			t.assert.deepStrictEqual(result[0].getGroups()[2], { type: 'wildcard', pattern: '?', match: 's' });
			t.assert.deepStrictEqual(result[0].getGroups()[3], { type: 'wildcard', pattern: '*', match: '' });
			t.assert.strictEqual(result[0].hasMatch(), true);
		});

		it('should return an empty array if any part, except for wildcard *, of the glob does not match', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '*.js?');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*.???');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*..??');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
		});

		it('should return an empty array if glob does not completely match the name', (t: test.TestContext) =>
		{
			let result = capture(['homer.js'], '?js');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '?');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], '*.?');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['homer.js'], 'ho*?j');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture(['bart.bar', 'lisa', 'maggie.', 'mr.burns'], '*.');
			t.assert.strictEqual(result[0].getGroups().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);
			t.assert.strictEqual(result[1].getGroups().length, 0);
			t.assert.strictEqual(result[1].hasMatch(), false);
			t.assert.strictEqual(result[3].getGroups().length, 0);
			t.assert.strictEqual(result[3].hasMatch(), false);
			t.assert.strictEqual(result[2].hasMatch(), true);
		});
	});
});

/*
 * Testing Error Cases for capture().getGroups()
 */
describe('When element in names array is not a string', function ()
{
	describe('capture()[x].getGroups()', function ()
	{
		it('should return an array containing an Error object', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture([0], '*.txt');
			t.assert.strictEqual(result.length, 1);


			expectInstanceOfError(t, result[0].getGroups()[0]);

			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture([undefined], 'bob');
			t.assert.strictEqual(result[0].getGroups().length, 1);

			expectInstanceOfError(t, result[0].getGroups()[0]);

			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture([['name.txt']], 'bob');
			t.assert.strictEqual(result[0].getGroups().length, 1);
			expectInstanceOfError(t, result[0].getGroups()[0]);
			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture(['homer', {}], '?');
			t.assert.strictEqual(result.length, 2);

			expectInstanceOfNotError(t, result[0].getGroups()[0]);

			expectInstanceOfError(t, result[1].getGroups()[0]);

			t.assert.strictEqual(result[0].hasMatch(), false);
			t.assert.strictEqual(result[1].hasMatch(), false);
		});
	});
});

/*
 * Testing Error Cases for capture().getAsterisk()
 */
describe('When invalid parameters are given to capture()', function ()
{
	describe('capture()[x].getAsterisk()', function ()
	{
		it('should return an empty array', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture([0], '*.txt');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture([undefined], 'bob');
			t.assert.strictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture(['homer', {}], '*');
			t.assert.strictEqual(result.length, 2);
			t.assert.notStrictEqual(result[0].getAsterisk().length, 0);
			t.assert.strictEqual(result[1].getAsterisk().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[1].hasMatch(), false);
		});
	});
});

/*
 * Testing Error Cases for capture().getQuestionMark()
 */
describe('When invalid parameters are given to capture()', function ()
{
	describe('capture()[x].getQuestionMark()', function ()
	{
		it('should return an empty array', (t: test.TestContext) =>
		{
			// @ts-ignore
			let result = capture([0], '?.txt');
			t.assert.strictEqual(result.length, 1);
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			result = capture([undefined], 'bob');
			t.assert.strictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), false);

			// @ts-ignore
			result = capture(['homer', {}], '?????');
			t.assert.strictEqual(result.length, 2);
			t.assert.notStrictEqual(result[0].getQuestionMark().length, 0);
			t.assert.strictEqual(result[1].getQuestionMark().length, 0);
			t.assert.strictEqual(result[0].hasMatch(), true);
			t.assert.strictEqual(result[1].hasMatch(), false);
		});
	});
});

/*
 * =============================================
 *      Test for deconstruct() Method
 * =============================================
 */
describe('When called with invalid glob', function ()
{
	describe('deconstruct()', function ()
	{
		it('should return an empty array', (t: test.TestContext) =>
		{
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct(123), []);
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct({}), []);
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct([]), []);
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct(true), []);
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct(''), []);
			// @ts-ignore
			t.assert.deepStrictEqual(deconstruct(), []);
		});
	});
});

describe('When called with valid glob', function ()
{
	describe('deconstruct()', function ()
	{
		it(`should return an array containing the glob's distinct parts`, (t: test.TestContext) =>
		{
			let result = deconstruct('**');
			t.assert.deepStrictEqual(result, ['*', '*']);
			result = deconstruct('???');
			t.assert.deepStrictEqual(result, ['?', '?', '?']);
			result = deconstruct('ab\\');
			t.assert.deepStrictEqual(result, ['ab\\']);
			result = deconstruct('*?**??\\ba');
			t.assert.deepStrictEqual(result, ['*', '?', '*', '*', '?', '?', '\\ba']);
			result = deconstruct('?\\\\?\***');
			t.assert.deepStrictEqual(result, ['?', '\\\\', '?', '*', '*', '*']);
			result = deconstruct('\/\*\*\???');
			t.assert.deepStrictEqual(result, ['\/', '*', '*', '?', '?', '?']);
		});
	});
});

describe('When called with option collapse === true', function ()
{
	describe('deconstruct()', function ()
	{
		it('should treat consecutive * as one', (t: test.TestContext) =>
		{
			const opt = { collapse: true };
			let result = deconstruct('****', opt);
			t.assert.deepStrictEqual(result, ['*']);
			result = deconstruct('*?a**?**c?*', opt);
			t.assert.deepStrictEqual(result, ['*', '?', 'a', '*', '?', '*', 'c', '?', '*']);
			result = deconstruct('??**?\****.**', opt);
			t.assert.deepStrictEqual(result, ['?', '?', '*', '?', '*', '.', '*']);
		});
	});
});

function expectInstanceOfError<T extends Error>(t: test.TestContext, err, target = Error): asserts err is T
{
	t.assert.ok(err instanceof target);
	t.assert.snapshot(err);
}

function expectInstanceOfNotError<T extends Error>(t: test.TestContext, err, target = Error): asserts err is T
{
	t.assert.ok(!(err instanceof target));
	t.assert.snapshot(err);
}
