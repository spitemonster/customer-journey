export function createCustomerJourneyMarkup( {
	autoplay = true,
	interval = 5,
	steps = 3,
} = {} ) {
	const stepBlocks = Array.from( { length: steps }, ( _, i ) => {
		const attrs = {
			label: `Step ${ i + 1 }`,
			description: `Description ${ i + 1 }`,
		};
		return `<!-- wp:seon/customer-journey-step ${ JSON.stringify( attrs ) } /-->`;
	} ).join( '\n' );

	// spacers either side so the block starts off screen and can be scrolled to center
	const spacer =
		'<!-- wp:spacer {"height":"1500px"} -->\n<div style="height:1500px" aria-hidden="true" class="wp-block-spacer"></div>\n<!-- /wp:spacer -->';

	const journeyAttrs = JSON.stringify( {
		heading: 'Journey',
		autoplay,
		autoplayInterval: interval,
	} );

	return [
		spacer,
		`<!-- wp:seon/customer-journey ${ journeyAttrs } -->\n${ stepBlocks }\n<!-- /wp:seon/customer-journey -->`,
		spacer,
	].join( '\n' );
}

export async function scrollToCustomerJourney( page ) {
	await page
		.locator( '.customer-journey' )
		.evaluate( ( el ) => el.scrollIntoView( { block: 'center' } ) );
}

// play state of the css progress animation on the active step
export function getActiveStepProgress( page ) {
	return page
		.locator( '.customer-journey-tab.is-active' )
		.evaluate( ( el ) => {
			const animation = el
				.getAnimations( { subtree: true } )
				.find( ( a ) => a.animationName === 'cj-progress' );
			return animation?.playState;
		} );
}

// skips current step to the end by triggering animation finish
export async function finishStep( page ) {
	await page
		.locator( '.customer-journey-tab.is-active' )
		.evaluate( ( el ) => {
			el.getAnimations( { subtree: true } )
				.filter( ( a ) => a.animationName === 'cj-progress' )
				.forEach( ( a ) => a.finish() );
		} );
}
