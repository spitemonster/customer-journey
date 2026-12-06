import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import {
	createCustomerJourneyMarkup,
	scrollToCustomerJourney,
	getActiveStageProgress,
	finishStage,
} from './utils';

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

test.describe( 'with scripts', () => {
	test.beforeEach( async ( { page } ) => {
		await page.goto( `/?p=${ postId }` );
		await scrollToCustomerJourney( page );
	} );

	test( 'autoplays through every stage and wraps to the first', async ( {
		page,
	} ) => {
		const tabs = page.locator( '.customer-journey-tab' );

		await expect( page.locator( '.customer-journey' ) ).toHaveClass(
			/is-advancing/
		);
		await expect( tabs.nth( 0 ) ).toHaveClass( /is-active/ );

		await finishStage( page );
		await expect( tabs.nth( 1 ) ).toHaveClass( /is-active/ );
		await expect( tabs.nth( 0 ) ).toHaveClass( /is-completed/ );

		await finishStage( page );
		await expect( tabs.nth( 2 ) ).toHaveClass( /is-active/ );

		await finishStage( page );
		await expect( tabs.nth( 0 ) ).toHaveClass( /is-active/ );
	} );

	test( 'does not play while off screen', async ( { page } ) => {
		await page.evaluate( () => window.scrollTo( 0, 0 ) );

		await expect( page.locator( '.customer-journey' ) ).not.toHaveClass(
			/is-advancing/
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'paused' );
	} );

	test( 'clicking a stage opens it', async ( { page } ) => {
		const toggle = page.getByRole( 'button', { name: 'Stage 3' } );

		await toggle.click();

		await expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
		await expect( page.getByText( 'Description 3' ) ).toBeVisible();
	} );

	test( 'hovering the active stage holds everything', async ( { page } ) => {
		const playButton = page.locator( '.customer-journey__play-button' );

		await page
			.locator(
				'.customer-journey-tab.is-active .customer-journey-tab__toggle'
			)
			.hover();

		await expect( page.locator( '.customer-journey' ) ).not.toHaveClass(
			/is-advancing/
		);
		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Play animation'
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'paused' );

		await page.mouse.move( 0, 0 );

		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Pause animation'
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'running' );
	} );

	test( 'hovering an inactive stage does not hold', async ( { page } ) => {
		await page.getByRole( 'button', { name: 'Stage 3' } ).hover();

		await expect( page.locator( '.customer-journey' ) ).toHaveClass(
			/is-advancing/
		);
	} );

	test( 'pause button stops and resumes autoplay', async ( { page } ) => {
		const playButton = page.locator( '.customer-journey__play-button' );

		await playButton.click();
		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Play animation'
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'paused' );

		await playButton.click();
		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Pause animation'
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'running' );
	} );

	test( 'arrow, home and end keys move focus between stages', async ( {
		page,
	} ) => {
		const toggles = page.locator( '.customer-journey-tab__toggle' );

		await toggles.first().focus();

		await page.keyboard.press( 'ArrowDown' );
		await expect( toggles.nth( 1 ) ).toBeFocused();

		await page.keyboard.press( 'End' );
		await expect( toggles.nth( 2 ) ).toBeFocused();

		await page.keyboard.press( 'ArrowDown' ); // clamps at the end
		await expect( toggles.nth( 2 ) ).toBeFocused();

		await page.keyboard.press( 'Home' );
		await expect( toggles.first() ).toBeFocused();

		await page.keyboard.press( 'Enter' );
		await expect( toggles.first() ).toHaveAttribute(
			'aria-expanded',
			'true'
		);
	} );

	test( 'reduced motion starts paused and selecting a stage keeps it paused', async ( {
		page,
	} ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.reload();
		await scrollToCustomerJourney( page );

		const playButton = page.locator( '.customer-journey__play-button' );
		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Play animation'
		);

		await page.getByRole( 'button', { name: 'Stage 2' } ).click();
		await page.mouse.move( 0, 0 ); // drop the hover hold so only `paused` is in play

		await expect( playButton ).toHaveAttribute(
			'aria-label',
			'Play animation'
		);
		await expect
			.poll( () => getActiveStageProgress( page ) )
			.toBe( 'paused' );
	} );
} );
