export const parseCommand = (line: string): ReadonlyArray<string> => {
	let withinQuote: "SINGLE" | "DOUBLE" | "NONE" = "NONE";
	let codeDelimiter = 0;
	let hasLeadingBackslash = false;
	let isInterWord = true;

	const result: string[] = [];
	const buffer: string[] = [];

	const whitespaces = /\s/;

	const chars = [...line, "\n"];
	for (let i = 0; i < chars.length; i++) {
		const char = chars[i];

		// Keep the Markdown delimiters so commands can forward the original code.
		if (char === "`" && withinQuote === "NONE" && !hasLeadingBackslash) {
			let length = 1;
			while (chars[i + length] === "`") {
				length++;
			}
			if (codeDelimiter === 0) {
				codeDelimiter = length;
			} else if (codeDelimiter === length) {
				codeDelimiter = 0;
			}
			buffer.push("`".repeat(length));
			i += length - 1;
			isInterWord = false;
			continue;
		}

		if (codeDelimiter !== 0) {
			buffer.push(char);
			continue;
		}

		if (whitespaces.test(char)) {
			if (isInterWord) {
				continue;
			}

			if (withinQuote === "NONE") {
				const part = buffer.join("");
				buffer.splice(0);
				isInterWord = true;
				result.push(part);
				continue;
			}
		}

		isInterWord = false;

		if (hasLeadingBackslash) {
			buffer.push(char);
			hasLeadingBackslash = false;
			continue;
		}

		if (char === `'`) {
			switch (withinQuote) {
				case "NONE":
					withinQuote = "SINGLE";
					continue;

				case "SINGLE":
					withinQuote = "NONE";
					continue;

				case "DOUBLE":
					buffer.push(`'`);
					continue;

				default:
					throw new Error();
			}
		}

		if (char === `"`) {
			switch (withinQuote) {
				case "NONE":
					withinQuote = "DOUBLE";
					continue;

				case "SINGLE":
					buffer.push(`"`);
					continue;

				case "DOUBLE":
					withinQuote = "NONE";
					continue;

				default:
					throw new Error();
			}
		}

		if (char === "\\") {
			hasLeadingBackslash = true;
			continue;
		}

		buffer.push(char);
	}

	if (withinQuote !== "NONE" || hasLeadingBackslash || codeDelimiter !== 0) {
		// fallback to simple split
		return line.split(whitespaces);
	}

	return result;
};
