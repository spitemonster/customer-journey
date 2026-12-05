/**
 * ESLint config: the @wordpress/scripts default, plus browser globals.
 */
const globals = require( 'globals' );
const wpConfig = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	...wpConfig,
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
		},
	},
];
