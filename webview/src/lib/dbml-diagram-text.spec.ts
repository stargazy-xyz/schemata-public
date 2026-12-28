import { describe, expect, it } from 'vitest';

import { fitColumns, textUnits, truncateToUnits, wrapToUnits } from './dbml-diagram-text';

describe('text fitting', () => {
	it('counts wide characters as two units', () => {
		expect(textUnits('abc')).toBe(3);
		expect(textUnits('日本語')).toBe(6);
		expect(textUnits('😀')).toBe(2);
	});

	it('truncates by width without splitting surrogate pairs', () => {
		expect(truncateToUnits('abcdef', 6)).toBe('abcdef');
		expect(truncateToUnits('abcdefg', 6)).toBe('abcde…');
		expect(truncateToUnits('日本語の説明', 8)).toBe('日本語…');
		expect(truncateToUnits('a😀😀😀', 4)).toBe('a😀…');
	});

	it('wraps into at most the given lines', () => {
		expect(wrapToUnits('abcdefghij', 4, 2)).toEqual(['abcd', 'efg…']);
		expect(wrapToUnits('日本語の説明', 8, 2)).toEqual(['日本語の', '説明']);
		expect(wrapToUnits('a😀b', 2, 3)).toEqual(['a', '😀', 'b']);
		expect(wrapToUnits('abc', 4, 2)).toEqual(['abc']);
	});

	it('shares a row between a name and a type', () => {
		expect(fitColumns('id', 'int', 28)).toEqual(['id', 'int']);
		const [name, type] = fitColumns('a_very_long_column_name_here', 'int', 28);
		expect(type).toBe('int');
		expect(textUnits(name)).toBeLessThanOrEqual(25);
		const [short, long] = fitColumns('id', 'a_very_long_enum_type_name_here', 28);
		expect(short).toBe('id');
		expect(textUnits(long)).toBeLessThanOrEqual(26);
		const both = fitColumns('x'.repeat(40), 'y'.repeat(40), 28);
		expect(textUnits(both[0]) + textUnits(both[1])).toBeLessThanOrEqual(28);
	});
});
