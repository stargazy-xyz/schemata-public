import { describe, expect, it } from 'vitest';

import { parseDbmlDiagram } from './dbml-diagram-parser';

describe('parse error message', () => {
	it.each([
		['Table a {\n  id int\n', "Line 3: Expect a closing brace '}'"],
		[
			'Table a {\n  id int\n}\nRef: a.id > b.id\n',
			"Line 4: Table 'b' does not exist in Schema 'public'"
		]
	])('shows the first diagnostic with its line', (dbml, message) => {
		expect(parseDbmlDiagram(dbml, {}).error).toBe(message);
	});
});
