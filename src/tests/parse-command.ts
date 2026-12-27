import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseCommand } from "../core/client/parse-command.ts";

describe("test for parseCommand", () => {
	it("sould split words by spaces", () => {
		assert.deepEqual(parseCommand("a s d f"), ["a", "s", "d", "f"]);
	});

	it("should preserve quoted spaces", () => {
		assert.deepEqual(parseCommand(`a ' s ' d`), ["a", " s ", "d"]);
	});

	it("should parse quoted quotes", () => {
		assert.deepEqual(parseCommand(`'a " s ' d`), ['a " s ', "d"]);
	});

	it("should ignore escaped quotes", () => {
		assert.deepEqual(parseCommand(`'a\\'s' "d\\"f"`), [`a's`, `d"f`]);
	});

	it("should ignore continuous spaces", () => {
		assert.deepEqual(parseCommand(`' a '  s  d`), [" a ", "s", "d"]);
	});

	it("should leading and trailing spaces", () => {
		assert.deepEqual(parseCommand(" a s "), ["a", "s"]);
	});

	it("should preserve quoted empty elements", () => {
		assert.deepEqual(parseCommand(`' ' ''`), [" ", ""]);
	});

	it("should accept single and double quotes", () => {
		assert.deepEqual(parseCommand(`'a s'  "d f"`), ["a s", "d f"]);
	});

	it("should fallback to plain split if match fails", () => {
		assert.deepEqual(parseCommand(`who's who`), [`who's`, "who"]);
	});

	it("should preserve inline code as one argument", () => {
		const code = '`it\'s a "test" C:\\tmp`';
		assert.deepEqual(parseCommand(`set key ${code} end`), [
			"set",
			"key",
			code,
			"end",
		]);
	});

	it("should preserve fenced code including the language and line breaks", () => {
		const code = "```js\nconst x = '`';\n  print(x);\n```";
		assert.deepEqual(parseCommand(`send ${code} next`), ["send", code, "next"]);
	});

	it("should only close code with a matching run of backticks", () => {
		assert.deepEqual(parseCommand("``a ` b`` `c d`"), ["``a ` b``", "`c d`"]);
	});

	it("should respect quoted and escaped backticks", () => {
		assert.deepEqual(parseCommand("'a ` b' \\`c"), ["a ` b", "`c"]);
	});

	it("should fall back to splitting for unclosed code", () => {
		assert.deepEqual(parseCommand("send `a b"), ["send", "`a", "b"]);
	});
});
