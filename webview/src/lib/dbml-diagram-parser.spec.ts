import { describe, expect, it } from 'vitest';

import { removeFieldFromDbml, removeTableFromDbml } from './dbml-diagram-mutation';
import { parseDbmlDiagram, tableKey } from './dbml-diagram-parser';

const SAME_NAME = `Table users {
  id int [pk]
  name text
}

Table auth.users {
  id int [pk]
  email text
}

Table posts {
  id int [pk]
  author_id int
}

Ref: posts.author_id > auth.users.id
`;

describe('tables that share a name across schemas', () => {
	it('gives each table its own key', () => {
		const { tables } = parseDbmlDiagram(SAME_NAME, {});
		const keys = tables.map((table) => tableKey(table.schema, table.name));
		expect(new Set(keys).size).toBe(tables.length);
	});

	it('moves only the table whose position changed', () => {
		const before = parseDbmlDiagram(SAME_NAME, {}).tables;
		const after = parseDbmlDiagram(SAME_NAME, {
			[tableKey('auth', 'users')]: { x: 900, y: 500 }
		}).tables;
		const find = (tables: typeof after, schema: string) =>
			tables.find((table) => table.schema === schema && table.name === 'users')!;
		expect(find(after, 'auth')).toMatchObject({ x: 900, y: 500 });
		expect(find(after, 'public').x).toBe(find(before, 'public').x);
		expect(find(after, 'public').y).toBe(find(before, 'public').y);
	});

	it('points a relationship at the table in its schema', () => {
		const [ref] = parseDbmlDiagram(SAME_NAME, {}).refs;
		const endpoints = [
			tableKey(ref.fromSchema, ref.fromTable),
			tableKey(ref.toSchema, ref.toTable)
		];
		expect(endpoints.sort()).toEqual(
			[tableKey('auth', 'users'), tableKey('public', 'posts')].sort()
		);
	});

	it('removes only the targeted table and field', () => {
		const withoutTable = removeTableFromDbml(SAME_NAME, { schema: 'auth', table: 'users' });
		expect(withoutTable).toContain('Table users {');
		expect(withoutTable).not.toContain('auth.users');

		const withoutField = removeFieldFromDbml(SAME_NAME, { schema: 'auth', table: 'users' }, 'email');
		expect(withoutField).toContain('name text');
		expect(withoutField).not.toContain('email');
	});
});
