import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { messages } from './messages';

const read = (name: string) =>
	readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const json = (name: string): Record<string, string> => JSON.parse(read(name));

describe('extension strings', () => {
	it('localizes every placeholder of package.json in each display language', () => {
		const placeholders = [...read('package.json').matchAll(/"%([\w.]+)%"/g)].map((m) => m[1]);
		expect(placeholders.length).toBeGreaterThan(0);
		for (const file of ['package.nls.json', 'package.nls.ja.json', 'package.nls.es.json']) {
			expect(Object.keys(json(file)).sort()).toEqual([...new Set(placeholders)].sort());
		}
	});

	it('has every notification in each display language', () => {
		const keys = Object.keys(messages.ja).sort();
		expect(Object.keys(messages.en).sort()).toEqual(keys);
		expect(Object.keys(messages.es).sort()).toEqual(keys);
	});
});
