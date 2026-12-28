import { describe, expect, it } from 'vitest';

import { removeFieldFromDbml, removeRefFromDbml, removeTableFromDbml } from './dbml-diagram-mutation';

const PROJECT = `Project p {
  Note: '''
    first


    second
  '''
}
`;

const users = { schema: 'public', table: 'users' };

describe('removal from the diagram', () => {
	it('leaves blank lines elsewhere in the document untouched', () => {
		const rest = `${PROJECT}

Table posts {
  id int
}
`;
		expect(removeTableFromDbml(`${rest}\nTable users {\n  id int\n}\n`, users)).toBe(rest);
		expect(removeFieldFromDbml(`${rest}\nTable users {\n  id int\n  name text\n}\n`, users, 'name')).toBe(
			`${rest}\nTable users {\n  id int\n}\n`
		);
		const posts = 'Table tags {\n  id int\n  post_id int\n}\n';
		expect(
			removeRefFromDbml(`${rest}\n${posts}\nRef: tags.post_id > posts.id\n`, {
				fromSchema: 'public',
				fromTable: 'tags',
				fromField: 'post_id',
				toSchema: 'public',
				toTable: 'posts',
				toField: 'id'
			})
		).toBe(`${rest}\n${posts}`);
	});

	it('does not leave doubled blank lines where a table was', () => {
		const dbml = 'Table a {\n  id int\n}\n\nTable users {\n  id int\n}\n\nTable b {\n  id int\n}\n';
		expect(removeTableFromDbml(dbml, users)).toBe(
			'Table a {\n  id int\n}\n\nTable b {\n  id int\n}\n'
		);
	});

	it.each([
		['its name', 'users', ''],
		['a qualified name', 'public.users', ''],
		['a quoted name', '"users"', ''],
		['its alias', 'U', ' as U']
	])('removes a table that a TableGroup lists by %s', (_, entry, alias) => {
		const dbml = `Table users${alias} {
  id int
}

Table posts {
  id int
}

TableGroup g [color: #000] {
  // users
  ${entry}
  posts
  Note: 'users'
}
`;
		expect(removeTableFromDbml(dbml, users)).toBe(`Table posts {
  id int
}

TableGroup g [color: #000] {
  // users
  posts
  Note: 'users'
}
`);
	});

	it('removes only the grouped table of the targeted schema', () => {
		const dbml = `Table users {
  id int
}
Table auth.users {
  id int
}
TableGroup g {
  users
  auth.users
}
`;
		const updated = removeTableFromDbml(dbml, { schema: 'auth', table: 'users' });
		expect(updated).toContain('TableGroup g {\n  users');
		expect(updated).not.toContain('auth.users');
	});
});
