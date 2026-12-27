/** Approximate width of SVG text: East Asian wide characters and emoji take two units. */
const WIDE_CHARACTER =
	/[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA000-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6\u{1F300}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u;

const ELLIPSIS = '\u2026';

function characterUnits(character: string): number {
	return WIDE_CHARACTER.test(character) ? 2 : 1;
}

export function textUnits(text: string): number {
	return Array.from(text).reduce((units, character) => units + characterUnits(character), 0);
}

/** Returns the longest prefix that fits, in whole characters. */
function prefix(characters: string[], maxUnits: number): string {
	let units = 0;
	let end = 0;
	while (end < characters.length && units + characterUnits(characters[end]) <= maxUnits) {
		units += characterUnits(characters[end]);
		end++;
	}
	return characters.slice(0, end).join('');
}

export function truncateToUnits(text: string, maxUnits: number): string {
	if (textUnits(text) <= maxUnits) return text;
	return `${prefix(Array.from(text), maxUnits - 1)}${ELLIPSIS}`;
}

/** Wraps text into at most `maxLines` lines, ending the last one with an ellipsis if cut. */
export function wrapToUnits(text: string, maxUnits: number, maxLines: number): string[] {
	let rest = Array.from(text);
	const lines: string[] = [];
	while (rest.length > 0 && lines.length < maxLines - 1) {
		// Take at least one character so that a narrow limit cannot loop forever.
		const line = prefix(rest, maxUnits) || rest[0];
		lines.push(line);
		rest = rest.slice(Array.from(line).length);
	}
	if (rest.length > 0) lines.push(truncateToUnits(rest.join(''), maxUnits));
	return lines;
}

/**
 * Fits a field name and its type into one row. The shorter one is kept whole where possible;
 * when both are long, each gets half.
 */
export function fitColumns(name: string, type: string, maxUnits: number): [string, string] {
	const half = Math.floor(maxUnits / 2);
	const typeLimit = Math.max(maxUnits - textUnits(name), Math.min(textUnits(type), half));
	const fittedType = truncateToUnits(type, typeLimit);
	return [truncateToUnits(name, maxUnits - textUnits(fittedType)), fittedType];
}
