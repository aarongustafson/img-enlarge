import eslintConfig from '@open-wc/eslint-config';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
	...eslintConfig,
	eslintConfigPrettier,
	{
		ignores: [
			'node_modules/**',
			'coverage/**',
			'demo/**',
			'**/*.ts',
			'test-results/**',
			'playwright-report/**',
			'_site/**',
		],
	},
	{
		files: ['scripts/**/*.js'],
		rules: {
			'import-x/no-extraneous-dependencies': [
				'error',
				{ devDependencies: true },
			],
		},
	},
];
