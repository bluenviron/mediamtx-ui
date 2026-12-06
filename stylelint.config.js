export default {
	rules: {},
	overrides: [
		{
			files: ['**/*.svelte'],
			customSyntax: 'postcss-html',
			rules: { 'rule-empty-line-before': 'never' }
		}
	]
};
