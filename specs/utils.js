export function createCustomerJourneyMarkup( {
	autoplay = true,
	interval = 5,
	stages = 3,
} = {} ) {
	const stageBlocks = Array.from( { length: stages }, ( _, i ) => {
		const attrs = {
			label: `Stage ${ i + 1 }`,
			description: `Description ${ i + 1 }`,
		};
		return `<!-- wp:seon/customer-journey-stage ${ JSON.stringify( attrs ) } /-->`;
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
		`<!-- wp:seon/customer-journey ${ journeyAttrs } -->\n${ stageBlocks }\n<!-- /wp:seon/customer-journey -->`,
		spacer,
	].join( '\n' );
}

export async function scrollToCustomerJourney( page ) {
	await page
		.locator( '.customer-journey' )
		.evaluate( ( el ) => el.scrollIntoView( { block: 'center' } ) );
}

// play state of the css progress animation on the active stage
export function getActiveStageProgress( page ) {
	return page
		.locator( '.customer-journey-tab.is-active' )
		.evaluate( ( el ) => {
			const animation = el
				.getAnimations()
				.find( ( a ) => a.animationName === 'cj-progress' );
			return animation?.playState;
		} );
}

// skips current stage to the end by triggering animation finish
export async function finishStage( page ) {
	await page
		.locator( '.customer-journey-tab.is-active' )
		.evaluate( ( el ) => {
			el.getAnimations()
				.filter( ( a ) => a.animationName === 'cj-progress' )
				.forEach( ( a ) => a.finish() );
		} );
}
