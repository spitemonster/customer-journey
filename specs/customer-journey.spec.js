import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import { createCustomerJourneyMarkup } from './utils';

let postId;

test.use( {
	contextOptions: { reducedMotion: 'no-preference', strictSelectors: true },
} );

// create test post with cj markup
test.beforeAll( async ( { requestUtils } ) => {
	const post = await requestUtils.createPost( {
		title: 'Customer Journey e2e',
		content: createCustomerJourneyMarkup(),
		status: 'publish',
	} );
	postId = post.id;
} );

// delete page when finished
test.afterAll( async ( { requestUtils } ) => {
	await requestUtils.rest( {
		method: 'DELETE',
		path: `/wp/v2/posts/${ postId }`,
		params: { force: true },
	} );
} );

test.describe( 'no scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'every stage is open', async ( { page } ) => {
		await page.goto( `/?p=${ postId }` );

		for ( const n of [ 1, 2, 3 ] ) {
			await expect(
				page.getByText( `Description ${ n }` )
			).toBeVisible();
		}
	} );
} );
