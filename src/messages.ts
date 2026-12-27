export type Locale = 'ja' | 'en' | 'es';

export const messages = {
	ja: {
		openDbmlFirst: 'DBML ファイルを開いてからプレビューを実行してください。',
		applyFailed: 'DBML ファイルへの変更を適用できませんでした。'
	},
	en: {
		openDbmlFirst: 'Open a DBML file before running the preview.',
		applyFailed: 'Could not apply the change to the DBML file.'
	},
	es: {
		openDbmlFirst: 'Abre un archivo DBML antes de ejecutar la vista previa.',
		applyFailed: 'No se pudo aplicar el cambio al archivo DBML.'
	}
} satisfies Record<Locale, Record<string, string>>;

export function resolveLocale(language: string): Locale {
	const base = language.toLowerCase().split('-')[0];
	return base === 'ja' || base === 'es' ? base : 'en';
}
